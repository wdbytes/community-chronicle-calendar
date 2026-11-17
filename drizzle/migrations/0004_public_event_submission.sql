ALTER TABLE public.events ADD COLUMN submitted_by_name text, ADD COLUMN submitted_by_organization text;
ALTER TABLE public.events ADD CONSTRAINT events_submitter_name_length CHECK (char_length(submitted_by_name) <= 100), ADD CONSTRAINT events_submitter_organization_length CHECK (char_length(submitted_by_organization) <= 200);
REVOKE SELECT ON public.events FROM anon, authenticated;
GRANT SELECT (id, title, description, starts_at, ends_at, all_day, location_name, address, organizer, website_url, registration_url, category_id, status, created_at, updated_at) ON public.events TO anon, authenticated;
GRANT ALL ON public.events TO service_role;