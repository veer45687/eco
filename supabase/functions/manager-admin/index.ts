import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
const roles = new Set(['member','volunteer','organizer','admin','manager']);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const authorization = req.headers.get('Authorization') || '';
  if (!authorization.startsWith('Bearer ')) return json({ error: 'Sign in is required.' }, 401);
  const url = Deno.env.get('SUPABASE_URL') || '';
  const readKey = (legacyName: string, keyMapName: string) => {
    const legacyValue = Deno.env.get(legacyName);
    if (legacyValue) return legacyValue;
    try { return JSON.parse(Deno.env.get(keyMapName) || '{}').default || ''; } catch { return ''; }
  };
  const anonKey = readKey('SUPABASE_ANON_KEY', 'SUPABASE_PUBLISHABLE_KEYS');
  const serviceKey = readKey('SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEYS');
  if (!url || !anonKey || !serviceKey) return json({ error: 'Manager backend is not configured. Check Supabase function secrets.' }, 503);

  const token = authorization.slice(7);
  const userClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: authorization } } });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: 'Your session is invalid. Sign in again.' }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const actorId = authData.user.id;
  const { data: actor, error: actorError } = await admin.from('profiles').select('role').eq('id', actorId).maybeSingle();
  if (actorError) return json({ error: 'Could not verify manager permissions.' }, 503);
  if (!actor || !['manager','admin'].includes(actor.role)) return json({ error: 'Manager access is required.' }, 403);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON request.' }, 400); }
  const action = String(body.action || '');
  if (action === 'list_users') {
    const page = Math.max(1, Math.min(10000, Math.floor(Number(body.page) || 1)));
    const perPage = 100;
    const { data: authUsers, error: usersError } = await admin.auth.admin.listUsers({ page, perPage });
    if (usersError) return json({ error: 'Could not load user accounts.' }, 503);
    const ids = (authUsers?.users || []).map((account) => account.id);
    const { data: profiles, error: profilesError } = ids.length
      ? await admin.from('profiles').select('id,full_name,role,city,created_at').in('id', ids)
      : { data: [], error: null };
    if (profilesError) return json({ error: 'Could not load user profiles.' }, 503);
    const profileMap = new Map((profiles || []).map((profile) => [profile.id, profile]));
    const users = (authUsers?.users || []).map((account) => {
      const profile = profileMap.get(account.id);
      const bannedUntil = account.banned_until || null;
      return {
        id: account.id,
        email: account.email || '',
        full_name: profile?.full_name || account.user_metadata?.full_name || '',
        role: profile?.role || 'member',
        city: profile?.city || '',
        created_at: account.created_at,
        last_sign_in_at: account.last_sign_in_at || null,
        banned_until: bannedUntil,
        is_suspended: Boolean(bannedUntil && Date.parse(bannedUntil) > Date.now())
      };
    });
    return json({ users, page, per_page: perPage, has_more: users.length === perPage });
  }

  const targetId = String(body.user_id || '');
  if (!/^[0-9a-f-]{36}$/i.test(targetId)) return json({ error: 'A valid user account ID is required.' }, 400);
  if (targetId === actorId) return json({ error: 'You cannot change your own role or access from this screen.' }, 400);
  const { data: target, error: targetError } = await admin.from('profiles').select('id,role').eq('id', targetId).maybeSingle();
  if (targetError || !target) return json({ error: 'The selected account was not found.' }, 404);

  if (action === 'set_role') {
    const role = String(body.role || '');
    if (!roles.has(role)) return json({ error: 'Choose a valid EcoHub role.' }, 400);
    const { error } = await admin.from('profiles').update({ role }).eq('id', targetId);
    if (error) return json({ error: 'The account role could not be updated.' }, 500);
    await admin.from('manager_audit_logs').insert({ actor_id: actorId, target_user_id: targetId, action: 'set_role', details: { previous_role: target.role, new_role: role } });
    return json({ message: 'Account role updated successfully.' });
  }
  if (action === 'set_access') {
    const enabled = body.enabled === true;
    const { error } = await admin.auth.admin.updateUserById(targetId, { ban_duration: enabled ? 'none' : '876000h' });
    if (error) return json({ error: 'Account access could not be updated.' }, 500);
    await admin.from('manager_audit_logs').insert({ actor_id: actorId, target_user_id: targetId, action: enabled ? 'restore_access' : 'suspend_access', details: {} });
    return json({ message: enabled ? 'Account access restored.' : 'Account access suspended.' });
  }
  return json({ error: 'Unsupported manager action.' }, 400);
});
