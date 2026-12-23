-- Idempotent starter catalogue for EcoHub environmental challenges.
-- Run after supabase/advanced_features.sql. Existing titles are left unchanged.
insert into public.eco_challenges
  (title, description, category, points, starts_at, ends_at, cadence, published, created_by)
select v.title, v.description, v.category, v.points, now(),
       '2027-12-31 23:59:59+00'::timestamptz, v.cadence, true,
       (select p.id from public.profiles p where p.role in ('manager','admin') order by p.created_at asc limit 1)
from (values
  ('Carry a Reusable Bottle','Use a refillable bottle instead of buying single-use bottled drinks. Share a short note about how you made it part of your routine.','Plastic Reduction',10,'daily'),
  ('Switch Off Unused Lights','When leaving a room, switch off lights that are not needed. Record one simple example from your day.','Energy Conservation',10,'daily'),
  ('Sort Household Waste','Separate recyclable dry waste from wet or organic waste using your local collection guidance.','Waste Management',20,'weekly'),
  ('Plan a No-Food-Waste Meal','Plan portions before a meal and store suitable leftovers safely so edible food is not wasted.','Food Waste Reduction',15,'weekly'),
  ('Reuse Before Replacing','Find one clean, usable household item that can be reused or repaired instead of replaced.','Recycling and Reuse',15,'weekly'),
  ('Track Your Water Use','Notice one everyday activity where water can be used more thoughtfully, then describe the change you made.','Water Conservation',15,'weekly'),
  ('Choose a Lower-Waste Shopping Trip','Take reusable bags or containers on a planned shopping trip and avoid unnecessary packaging where practical.','Sustainable Living',20,'one_time'),
  ('Share One Local Eco Tip','Share a practical, respectful environmental tip with your family, class or community group.','Community Awareness',10,'one_time'),
  ('Review Your Energy Habits','For one week, note simple opportunities to reduce unnecessary electricity use at home or school.','Energy Conservation',25,'weekly'),
  ('Make a Reuse Corner','Organise a small place for clean reusable stationery, containers or books so they can be used again.','Recycling and Reuse',20,'one_time')
) as v(title,description,category,points,cadence)
where not exists (
  select 1 from public.eco_challenges c where lower(c.title)=lower(v.title)
);
