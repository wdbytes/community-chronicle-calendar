CREATE TYPE public.event_status AS ENUM ('draft','pending','published','rejected','archived');

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  color text NOT NULL DEFAULT '#64748b',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are public" ON public.categories FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  all_day boolean NOT NULL DEFAULT false,
  location_name text,
  address text,
  organizer text,
  website_url text,
  registration_url text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  status public.event_status NOT NULL DEFAULT 'pending',
  submitted_by_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX events_starts_at_idx ON public.events (starts_at);
CREATE INDEX events_status_idx ON public.events (status);
GRANT SELECT ON public.events TO anon, authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published events are public" ON public.events FOR SELECT TO anon, authenticated USING (status = 'published');

CREATE OR REPLACE FUNCTION public.validate_event() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.ends_at IS NOT NULL AND NEW.ends_at < NEW.starts_at THEN
    RAISE EXCEPTION 'Event end must be after start';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END $$;
CREATE TRIGGER events_validate BEFORE INSERT OR UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.validate_event();

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER categories_touch BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.categories (name, slug, description, color, sort_order) VALUES
('Community','community','Neighborhood gatherings, volunteer days and civic life.','#2563eb',1),
('Arts & Culture','arts-culture','Concerts, exhibits, theater and festivals.','#c026d3',2),
('Education','education','Classes, lectures, workshops and library programs.','#0891b2',3),
('Government','government','Public meetings, hearings and town halls.','#475569',4),
('Health & Wellness','health-wellness','Fitness, health screenings and wellbeing.','#16a34a',5),
('Sports & Recreation','sports-recreation','Games, races, outdoor and recreation programs.','#ea580c',6),
('Family','family','Kid-friendly and all-ages activities.','#db2777',7),
('Business','business','Networking, markets and small business events.','#ca8a04',8);

WITH m AS (SELECT date_trunc('month', now() AT TIME ZONE 'America/New_York')::date AS d),
c AS (SELECT id, slug FROM public.categories)
INSERT INTO public.events (title, description, starts_at, ends_at, all_day, location_name, address, organizer, website_url, registration_url, category_id, status)
SELECT e.title, e.descr,
  ((SELECT d FROM m) + e.day_off + e.st) AT TIME ZONE 'America/New_York',
  ((SELECT d FROM m) + e.day_off + e.en) AT TIME ZONE 'America/New_York',
  e.all_day, e.loc, e.addr, e.org, e.web, e.reg,
  (SELECT id FROM c WHERE c.slug = e.cat), 'published'
FROM (VALUES
 (2, time '19:00', time '20:00', false, 'School Board Community Town Hall', 'Join school board members for an open conversation about district priorities for the coming year.', 'White Hall Elementary Gym', '120 School Rd', 'County School Board', 'https://example.org', NULL, 'government'),
 (4, time '11:00', time '13:00', false, 'The Menopause Journey and Chronic Pain', 'A free educational talk with a local physician followed by Q&A.', 'Central Library, Room B', '201 E Market St', 'Community Health Network', NULL, 'https://example.org/register', 'health-wellness'),
 (4, time '17:30', time '19:00', false, 'Glow Golf Putt-Putt', 'Black-light mini golf for teens and families. Snacks provided.', 'Northside Rec Center', '45 Park Ave', 'Parks & Recreation', NULL, NULL, 'family'),
 (6, time '19:30', time '21:30', false, 'English Country Dance', 'Live music and called dances. No partner or experience needed.', 'Grange Hall', '9 Mill Ln', 'Folk Dance Society', 'https://example.org', NULL, 'arts-culture'),
 (7, time '10:30', time '12:00', false, 'Service Dogs 2026 Graduation', 'Celebrate this year''s graduating service dog teams.', 'Fairgrounds Pavilion', '300 Fair St', 'Service Dogs of Virginia', 'https://example.org', NULL, 'community'),
 (9, time '18:00', time '20:00', false, 'Small Business Networking Night', 'Meet local entrepreneurs over light refreshments.', 'Main Street Coffee', '88 Main St', 'Chamber of Commerce', NULL, 'https://example.org/register', 'business'),
 (11, time '08:00', time '09:30', false, 'Saturday 5K Fun Run', 'An easy loop through the river trail. All paces welcome.', 'Riverside Park', '1 River Rd', 'Run Club', NULL, 'https://example.org/register', 'sports-recreation'),
 (11, time '10:00', time '11:00', false, 'Storytime at the Library', 'Picture books and songs for ages 2–6.', 'Central Library', '201 E Market St', 'Public Library', NULL, NULL, 'family'),
 (14, time '09:00', time '15:00', false, 'Intro to Digital Photography', 'Hands-on workshop covering camera basics and composition.', 'Community College, Hall 3', '500 College Dr', 'Adult Education', NULL, 'https://example.org/register', 'education'),
 (15, time '19:00', time '21:00', false, 'City Council Meeting', 'Regular monthly session. Public comment at 7:15 pm.', 'City Hall Chambers', '100 Civic Plaza', 'City Council', 'https://example.org', NULL, 'government'),
 (18, time '00:00', time '23:59', true, 'Holiday Craft Show', 'Over 60 local makers selling handmade goods.', 'Fairgrounds Expo Hall', '300 Fair St', 'Arts Council', 'https://example.org', NULL, 'arts-culture'),
 (20, time '08:00', time '13:00', false, 'Farmers Market', 'Seasonal produce, baked goods and crafts.', 'Market Square', 'Market Square', 'Downtown Association', NULL, NULL, 'business'),
 (22, time '12:00', time '13:00', false, 'Lunchtime Yoga in the Park', 'Bring a mat. Gentle flow for all levels.', 'Riverside Park Lawn', '1 River Rd', 'Wellness Collective', NULL, NULL, 'health-wellness'),
 (24, time '00:00', time '23:59', true, 'Neighborhood Clean-Up Day', 'Gloves and bags provided. Meet at the pavilion.', 'Riverside Park', '1 River Rd', 'Neighbors United', NULL, 'https://example.org/register', 'community'),
 (26, time '19:00', time '21:00', false, 'Community Choir Winter Concert', 'An evening of seasonal choral music.', 'First Street Theater', '12 First St', 'Community Choir', 'https://example.org', NULL, 'arts-culture'),
 (33, time '18:30', time '20:00', false, 'Library Book Club', 'Discussing this month''s pick. New members welcome.', 'Central Library', '201 E Market St', 'Public Library', NULL, NULL, 'education'),
 (36, time '10:00', time '14:00', false, 'Winter Youth Basketball Clinic', 'Skills clinic for ages 8–14.', 'Northside Rec Center', '45 Park Ave', 'Parks & Recreation', NULL, 'https://example.org/register', 'sports-recreation')
) AS e(day_off, st, en, all_day, title, descr, loc, addr, org, web, reg, cat);