import { createClient } from '@supabase/supabase-js';

// Vite embeds VITE_* values at build time. Support both the older ANON names
// and the newer PUBLISHABLE names used by Supabase's dashboard.
const env = import.meta.env || {};
const url = String(env.VITE_SUPABASE_URL || env.VITE_SUPABASE_PROJECT_URL || '').trim().replace(/\/$/, '');
const key = String(env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

let client = null;
let configurationError = '';

if (!url || !key) {
  configurationError = 'Missing VITE_SUPABASE_URL and/or VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY). Configure them in the GitHub Actions repository or github-pages environment, then rebuild.';
} else {
  try {
    const parsed = new URL(url);
    if (!['https:', 'http:'].includes(parsed.protocol) || (parsed.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(parsed.hostname))) {
      throw new Error('The Supabase project URL must use HTTPS.');
    }
    if (!/^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.test(key)) {
      throw new Error('The Supabase key does not look like a publishable/anon key. Never use a service-role or secret key in the browser.');
    }
    client = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  } catch (error) {
    configurationError = error instanceof Error ? error.message : 'Supabase configuration is invalid.';
  }
}

export const supabase = client;
export const supabaseConfigStatus = Object.freeze({
  configured: Boolean(client),
  error: configurationError
});
