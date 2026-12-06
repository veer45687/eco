# EcoHub — A Platform for a Sustainable Future

EcoHub connects community members, volunteers and organizers with environmental initiatives, cleanliness drives and sustainability programs.

## Technology and hosting

- React 18 + Vite
- Supabase Auth + PostgreSQL + Row Level Security
- GitHub repository: https://github.com/veer45687/eco
- GitHub Pages frontend deployment through GitHub Actions
- Local development with Vite
- Hash-based page routing so navigation works on GitHub Pages

## Pages included

- Home: daily environmental slogan, initiative overview and verified-impact placeholders
- Initiatives: six sustainability focus areas
- Programs & Drives: search/filter, published program listings and upcoming events
- Join Community: volunteer registration plus optional Google Forms embed
- Volunteer Dashboard: personal event registrations, applications and environmental reports
- About Us and Contact Us
- Organizer/Admin: create programs and events, review volunteer applications and view environmental reports

## Run locally

1. Install Node.js 20 or later.
2. Clone the repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
6. Run `npm run dev` and open the local URL printed by Vite.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. In Authentication settings, configure the local and deployed site URLs and allowed redirect URLs.
4. Create your first account through EcoHub.
5. In the Supabase SQL Editor, assign organizer/admin access to your account:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

Find the UUID in Supabase Authentication → Users. Do not make an untrusted user an admin.

The schema includes profiles, programs, events, event registrations, volunteer applications, environmental reports, contribution records and contact messages. Row Level Security is enabled. Review policies and test with separate member and admin accounts before inviting real users.

**Never expose the Supabase service-role key in browser code or in GitHub.** The browser may use only the publishable/anon key. Admin privileges are enforced through Supabase policies, not merely hidden UI.

## Google Form integration

Set these optional public GitHub Actions repository variables (Settings → Secrets and variables → Actions → Variables):

- `VITE_GOOGLE_FORM_EMBED_URL` — published Google Form embed URL (usually `/viewform?embedded=true`).
- `VITE_GOOGLE_FORM_PUBLIC_URL` — public form link.
- `VITE_CONTACT_EMAIL` — organization contact email.
- `VITE_INSTAGRAM_URL` and `VITE_FACEBOOK_URL` — official social profile URLs.

These values are public in the browser bundle. Do not store secrets in them. Leave them unset until the organization has real destinations; the site will not show placeholder contact links.

The embedded form is optional. The built-in volunteer form stores submissions in Supabase.

## GitHub Pages deployment

The workflow `.github/workflows/deploy.yml` validates the Supabase deployment secrets, builds the Vite application and publishes `dist/` on pushes to `main`. It intentionally stops with a clear error if required backend settings are missing rather than deploying a front end whose sign-in and data features cannot work.

1. GitHub repository → Settings → Secrets and variables → Actions.
2. Add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (Supabase anon or publishable key; never the service-role key)
3. GitHub repository → Settings → Pages → set source to **GitHub Actions**. This one-time repository setting must be enabled by an owner; the workflow does not attempt to change repository settings because its token does not have admin permission.
4. Push changes to `main` or manually run the workflow under Actions.

Expected URL: https://veer45687.github.io/eco/

GitHub Pages hosts the frontend only. Supabase remains the backend and must be configured separately. The site will show no live events until organizers publish them in the database.

## Important implementation notes

- Impact counters deliberately show an empty marker until verified contribution records are wired into reporting. No fabricated impact figures are displayed.
- Program/event cards shown when no programs are published are clearly labelled sample content; actual event dates are never invented.
- The organizer area supports creating programs/events and reviewing applications/reports. Event registration publication, date and capacity rules are enforced in the database and covered by a PostgreSQL integration workflow. Further production work should add audit logs, rate limiting, image storage rules, notification delivery, profile editing and broader end-to-end tests.
- Contact email and map location in `src/config.js` / Contact page are starter values and must be replaced with the organization’s real details.


## Advanced ecosystem migration

After the base schema, run `supabase/advanced_features.sql` in the Supabase SQL Editor. This additive migration introduces the data foundation for:
- Verified EcoPoints, challenge submissions and review-driven point awards.
- User impact summaries, certificates, notifications and preferences.
- Community groups, approved local environmental locations and moderated reuse listings.
- Learning resources, announcements and an approved campaign gallery.
- Private evidence/photo storage buckets with authenticated ownership policies.
- Extended environmental reports with optional coordinates and evidence paths.

The migration is designed to be re-runnable. It creates private storage buckets and policies; uploaded evidence is not publicly exposed. Organizers must review challenge evidence before points are awarded. Contribution points are generated only when an organizer marks a contribution verified.

**Production note:** The migration adds database structures and authorization rules; it does not populate environmental locations, create real challenges, issue certificates, or generate real-world impact records. Organizers must publish verified content. Storage upload limits and MIME types are enforced by the bucket configuration. Review the policies with separate volunteer and organizer test accounts before launch.


The Eco+ Hub uses an OpenStreetMap/Leaflet view for verified environmental locations. Map markers and place lists are sourced only from verified database records; the map falls back to a country-level view when no locations have been published. EcoPoints trends, private signed media previews and issued certificate downloads are also account/database-driven.
