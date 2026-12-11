-- Apply this migration to an existing EcoHub Supabase project.
-- The public form can submit messages, but anonymous visitors cannot read them.
alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
on public.contact_messages
for insert to anon, authenticated
with check (
  length(trim(name)) between 2 and 100
  and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  and length(trim(subject)) between 2 and 160
  and length(trim(message)) between 5 and 5000
);

drop policy if exists "Organizers read contact messages" on public.contact_messages;
create policy "Organizers read contact messages"
on public.contact_messages
for select to authenticated
using (public.has_ecohub_role(array['admin','organizer']));

grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;
