-- Lets the app hear about new and changed events and open calls. Row level security
-- still applies: members aren't told about drafts.
alter publication supabase_realtime add table public.events, public.open_calls;
