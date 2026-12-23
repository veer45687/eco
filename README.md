# EcoHub — A Platform for a Sustainable Future

EcoHub is a community-focused sustainability platform that helps people discover environmental initiatives, volunteer for local programs, report community concerns and track verified contributions. It brings public information, volunteer workflows and organizer tools together in one responsive web application.

**Repository:** https://github.com/veer45687/eco  
**Frontend hosting:** GitHub Pages  
**Backend:** Supabase

## Project objectives

- Make environmental programs and cleanliness drives easier to discover.
- Connect volunteers, schools, community groups and organizers.
- Support practical action across waste, recycling, water, energy, food and green spaces.
- Keep participation and impact reporting transparent by distinguishing verified records from examples or unverified submissions.

## Features

### Public website
- Home page with a daily environmental message, sustainability focus areas and verified-impact summaries.
- Initiative directory for waste management, recycling and reuse, renewable energy, water conservation, food waste reduction and environmental sustainability.
- Searchable community programs and published upcoming events.
- Volunteer registration with skills, interests and availability.
- About and contact pages.
- Responsive light/dark appearance and installable-web-app support where the browser supports it.

### Signed-in community features
- Supabase email/password authentication.
- Personal dashboard for event registrations, volunteer applications and environmental reports.
- Environmental concern reporting.
- Community discussion board with replies and moderation/reporting controls.
- EcoAI community intelligence: discussion summaries, selected-message translation, draft action plans, recurring-topic discovery and community FAQ suggestions.
- EcoAI Studio: educational EcoScan image guidance, flexible Green Habit plans, Campaign Creator drafts, EcoLearning Tutor lessons and safe Reuse Idea suggestions.
- Newsroom page with RSS-backed headlines, category filtering, search and locally saved bookmarks. News availability depends on the deployed Supabase Edge Function and the upstream publishers' feeds.

### Eco+ Hub and organizer tools
- Eco+ Hub areas for impact, missions, verified local places, reporting, learning, calendar, community, reuse exchange, notifications, gallery and calculators.
- Organizer/admin tools for publishing programs, events, challenges and announcements; reviewing volunteer activity; moderating community content; and verifying contributions.
- Advanced data structures for EcoPoints, certificates, notifications, groups, marketplace listings and private evidence storage are provided by the optional advanced SQL migration.

Features that require authentication, database migrations, organizer permissions or real published data will remain unavailable until the corresponding backend setup is complete. The interface does not treat sample program cards as confirmed events or unverified submissions as measured environmental impact.

## Technology stack

| Area | Technology |
| --- | --- |
| UI | React 18 |
| Build and development | Vite 6 |
| Language | JavaScript (ES modules) and JSX |
| Styling | CSS, responsive media queries, CSS variables |
| Icons | lucide-react |
| Backend client | Supabase JavaScript client |
| Backend services | Supabase Auth, PostgreSQL, Row Level Security, RPC functions and Storage |
| Maps | Leaflet and React Leaflet |
| Hosting and CI/CD | GitHub Pages and GitHub Actions |
| News aggregation | Supabase Edge Function using public RSS feeds |

The current repository uses Vite and hash-based navigation. It is not a Next.js application.

## Architecture and project structure

```text
eco/
├── .github/
│   └── workflows/
│       └── deploy.yml           # GitHub Pages build and deployment
├── public/                      # Static assets, PWA manifest, service worker and icons
├── src/
│   ├── main.jsx                 # Application shell, navigation and core pages
│   ├── style.css                # Shared styles and page-specific responsive styles
│   ├── advanced.jsx             # Eco+ Hub workspace
│   ├── admin-advanced.jsx       # Advanced organizer controls
│   ├── impact-dashboard.jsx     # Impact dashboard
│   ├── public-forum.jsx         # Community discussion board
│   ├── news-page.jsx            # Newsroom interface
│   ├── config.js                # Optional public form/contact/social settings
│   └── lib/
│       └── supabase.js          # Supabase client initialization
├── supabase/
│   ├── schema.sql               # Core tables, policies and database functions
│   ├── advanced_features.sql    # Additive advanced feature migration
│   ├── public_community_chat.sql # Public discussion board tables and policies
│   └── functions/
│       └── news-feed/           # RSS aggregation Edge Function
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

The tree above highlights the main application files; additional public assets and SQL scripts may be present. The application shell owns the main hash-based routes and shared header/footer. Feature areas are split into focused React modules, with shared styles in `src/style.css`. The Supabase client is initialized once and imported by the pages that need backend access.

## Requirements

- Node.js 20 or later.
- npm.
- A Supabase project for authentication and data-backed features.
- Supabase CLI only if you plan to deploy Edge Functions from your machine.

## Installation and local development

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/veer45687/eco.git
   cd eco
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local environment file:

   ```bash
   cp .env.example .env.local
   ```

4. Add your Supabase project URL and browser-safe publishable/anon key to `.env.local`:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```

5. Start the Vite development server:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (normally `http://localhost:5173`).

Other optional public settings can be added to `.env.local`:

```dotenv
VITE_GOOGLE_FORM_EMBED_URL=
VITE_GOOGLE_FORM_PUBLIC_URL=
VITE_CONTACT_EMAIL=
VITE_INSTAGRAM_URL=
VITE_FACEBOOK_URL=
```

These values are embedded in the browser build and must not contain secrets. Leave them empty until the organization has confirmed public destinations.

## Supabase backend setup

1. Create a Supabase project.
2. Open the Supabase SQL Editor and run `supabase/schema.sql`.
3. Configure Authentication → URL Configuration with your local development URL and deployed website URL, including the allowed redirect URLs.
4. Set the Supabase URL and publishable/anon key in the frontend environment.
5. Create an account through EcoHub.
6. If the account is an authorized organizer, assign its role in the SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = 'YOUR_AUTH_USER_UUID';
   ```

   Obtain the UUID from Supabase Authentication → Users. Only grant elevated access to trusted organizers.

The core schema contains the profile, program, event, registration, volunteer application, environmental report and contact-message data used by the main application. Row Level Security policies are part of the schema. Test access with separate member and organizer accounts before opening the platform to the public.

### Optional feature migrations

For the public community discussion board, run `supabase/public_community_chat.sql` after the core schema. This creates the discussion and report tables plus their access policies.

For Eco+ Hub features, run `supabase/advanced_features.sql` to add the database structures and policies for advanced Eco+ Hub features such as EcoPoints, challenges, certificates, notifications, community groups, environmental locations, reuse listings, gallery submissions and private evidence storage.

To add the initial published environmental challenge catalogue, run `supabase/seed_eco_challenges.sql` after the advanced feature migration. The script is idempotent by challenge title. The live EcoHub project has already been seeded with these starter challenges.

This migration creates the data structures and authorization rules; it does not automatically populate verified places, publish challenges, issue certificates or create real impact records. Organizers must review and publish genuine information. Review the storage and RLS policies before production use.

**Security:** Never put a Supabase service-role key in frontend code, `.env.local`, GitHub Pages variables or any browser-visible setting. The frontend must use only the publishable/anon key. Authorization must be enforced by database policies, not by hiding buttons in the UI.

## External services and integrations

- **Supabase:** authentication, PostgreSQL data, Row Level Security, RPC functions and Storage.
- **Google Forms (optional):** public embed and form links supplied through the optional Vite environment variables.
- **News RSS feeds:** the newsroom requests the `news-feed` Supabase Edge Function, which aggregates configured public RSS sources. Publishers control feed availability and content; the page links back to the original publisher.
- **Leaflet / React Leaflet:** map rendering in Eco+ Hub. Map tiles and any required attribution are subject to the configured tile provider's terms.
- **GitHub Pages:** static frontend hosting.

### Deploy the news Edge Function

If the newsroom is included in your deployed build, deploy its Edge Function from the repository root using the Supabase CLI:

```bash
supabase functions deploy news-feed
```

The function uses configured public RSS feeds and does not require a frontend API key. Confirm each publisher's current feed terms and availability before production use.

## Build, validation and preview

Install dependencies and create a production build:

```bash
npm install
npm run build
```

The GitHub Actions workflow `.github/workflows/validate.yml` runs the same production build for pull requests targeting `main` and pushes to `main` or `feat/**` branches. It checks compilation and bundling; it is not a substitute for testing authenticated flows against a configured Supabase project.

Preview the generated build locally:

```bash
npm run preview
```

The build output is written to `dist/`.


## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` builds and deploys the frontend when changes are pushed to `main`, or when manually started from the Actions tab.

1. In GitHub → Settings → Secrets and variables → Actions, configure:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. In GitHub → Settings → Pages, choose **GitHub Actions** as the deployment source.
3. Merge or push the intended changes to `main`, or run the deployment workflow manually.

The Vite configuration uses `/eco/` as the production base path for GitHub Actions. The expected project site URL is:

https://veer45687.github.io/eco/

GitHub Pages hosts only the frontend. Supabase and the news Edge Function remain separately hosted backend services. The deployment workflow currently warns when Supabase variables are absent; backend-dependent features will not work until they are configured.

## Screenshots and previews

No maintained screenshot gallery is currently included in the repository. Add approved desktop and mobile captures under `docs/screenshots/` and link them here when available. Do not use sample data or placeholder captures to imply a live production deployment.

## Quality and accessibility notes

- Layouts use responsive CSS breakpoints and fluid sizing for common desktop, tablet and mobile widths.
- Keyboard focus indicators and a skip-to-content link are provided.
- Reduced-motion preferences are respected.
- Supabase RLS is required for secure member and organizer data access.
- Test authentication, volunteer registration, event registration, reporting, organizer actions, forum moderation and the newsroom Edge Function against a configured Supabase project before production launch.

## Contributing

1. Fork the repository or create a feature branch.
2. Keep changes focused and preserve existing workflows and database contracts.
3. Run `npm install` and `npm run build` before opening a pull request.
4. Include screenshots for visible UI changes when possible.
5. Describe any new environment variables, SQL migrations, Edge Functions or external services in the pull request.
6. Never commit secrets, private user data or unverified impact claims.

## Roadmap

- Add automated browser-based end-to-end coverage for key volunteer and organizer journeys.
- Add approved screenshots and visual regression checks across common screen sizes.
- Improve notification delivery through explicitly configured channels.
- Add profile editing, audit trails and operational monitoring.
- Expand newsroom imagery and source coverage only where publisher feed terms permit.
- Continue accessibility testing with keyboard and assistive technology.

## License

No license is declared in this repository at the time of this documentation update. Add a license file before permitting reuse or redistribution.

## EcoAI assistant and community AI

EcoHub's AI experience uses a Supabase Edge Function so the provider key never appears in the browser.

### Phase 1 features
- EcoAI assistant in the Eco+ Hub with short conversation context and starter prompts.
- Public community discussions can mention `@EcoAI`. The AI response is saved as a visibly labelled EcoAI reply, not as a fake human account.
- AI replies are separate from member posts and can be hidden by moderators.
- Private assistant conversation state is kept in the browser session and is not written to member profiles or the database.
- The function requires a signed-in member, limits prompts and context, and enforces a default quota of 10 requests per user per UTC day.
- Provider credentials are read only by the Edge Function. Never add them to `VITE_*` variables or frontend files.

### Provider setup (free-first)
The default adapter uses the Gemini Developer API Flash-Lite model. Free-tier access and quotas depend on provider eligibility and may change. Do not enable paid billing for this project as part of this setup. If the free tier is unavailable, EcoAI will return a clear setup/eligibility message and the existing educational guidance remains available. Review the provider's current data-use terms before sending any content; free-tier prompts may be used to improve provider services. Do not submit private information or sensitive personal data.

Configure `GEMINI_API_KEY` as a Supabase Edge Function secret and optionally set `GEMINI_MODEL`. Keep both values out of Git and the frontend.

```bash
supabase secrets set GEMINI_API_KEY=YOUR_KEY
supabase secrets set GEMINI_MODEL=gemini-2.5-flash-lite
supabase functions deploy eco-ai
```

Apply `supabase/eco_ai.sql` in the Supabase SQL Editor after `supabase/public_community_chat.sql`. This repository change does not automatically alter the live Supabase database or deploy the Edge Function.

### Safety and moderation
EcoAI is labelled as AI, provides educational suggestions rather than authoritative local decisions, and does not invent verified impact figures. Community AI responses are visible only while their parent discussion is published; moderators can hide them. The daily quota is enforced in PostgreSQL, and the Edge Function verifies the member's Supabase session before processing requests.


Full phased feature roadmap and safeguards: [docs/ai-roadmap.md](docs/ai-roadmap.md).


### Phase 3 — EcoAI Studio
The EcoAI Studio route adds five on-demand tools: EcoScan (JPG/PNG/WebP item image guidance), Green Habit Coach, Campaign Creator, EcoLearning Tutor and Reuse Idea Generator. All requests use the existing authenticated `eco-ai` Supabase Edge Function and the shared daily quota. EcoScan images are sent for one-time processing and are not stored by this application. The tool outputs are drafts/educational suggestions, not official local disposal decisions or verified impact data. The feature requires the already-configured Gemini provider and Edge Function deployment; no additional SQL migration or provider secret is introduced.


### Community Action Intelligence — Phase 4
EcoHub adds Volunteer Match (published programs and upcoming events only), Impact Explainer (verified drive records only), Issue Report Assistant (drafts only; no automatic submission), and News Briefing (summaries of selected RSS excerpts with the original publisher link). The tools call the authenticated `eco-ai` Supabase Edge Function and reuse the existing per-user daily quota. Volunteer preferences are request-only and are not saved by this feature. Deploy the updated Edge Function after merging; no new SQL migration or provider secret is required.


### Phase 5 — EcoHub Field Studio
The Field Studio route (`#/field-studio`) introduces:
- **Organizer Copilot:** an organizer/admin-only briefing based on aggregate event registration counts, volunteer application statuses and verified impact totals. The Edge Function checks the user's role server-side and excludes member contact details.
- **Drive Planner:** drafts a safe, time-blocked community activity plan, including preparation, accessibility, roles and follow-up. It does not create or publish events.
- **Voice & Accessibility:** optional browser speech input/output, larger text and higher-contrast display controls. Browser support varies; typing remains available.
- **Local Knowledge:** answers using published EcoHub `learning_resources` only and returns source links where supplied. It does not crawl arbitrary websites and will decline when no approved source matches.

These tools reuse the authenticated `eco-ai` Edge Function, existing Gemini configuration and daily quota. No new provider key is introduced. Organizer Copilot requires the existing profile role to be `admin` or `organizer`. Local Knowledge requires the optional advanced feature migration and published resources. Learning analytics are deliberately deferred until an explicit opt-in and privacy/retention design is approved.


## Supabase frontend configuration

The Vite frontend reads its Supabase settings at **build time**. For local development, copy `.env.example` to `.env.local` in the repository root (Vite does not automatically load a file named `.env.example`), then confirm these values are present:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_LEGACY_ANON_KEY
```

The frontend also accepts `VITE_SUPABASE_PUBLISHABLE_KEY` as the key variable name. Use only the Supabase publishable key (or legacy anon JWT) in browser builds. **Never put a service-role or `sb_secret_` key in a `VITE_*` variable.**

For GitHub Pages, add the project URL and publishable/anon key as GitHub Actions repository secrets/variables, or as secrets/variables in the `github-pages` environment:
- `VITE_SUPABASE_URL` (or `SUPABASE_URL`)
- `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_ANON_KEY`, or `SUPABASE_PUBLISHABLE_KEY`)

The Pages build job now reads both repository-level and `github-pages` environment configuration and stops with a clear error instead of silently publishing a site with Supabase disabled. Changes to these values require a fresh GitHub Pages build/deployment.

## Contact form database setup

For an existing Supabase project, run `supabase/contact_messages_access.sql` once in the Supabase SQL Editor. It enables validated public message submission while keeping message reading restricted to authenticated organizers/admins. The form's React component is kept stable outside the main app component so typing does not remount the form or lose cursor focus.


## Profile recovery and manager administration

If EcoHub reports that `public.profiles` is missing, run `supabase/repair_profiles.sql` in the Supabase SQL Editor. It creates/backfills the profile table, restores the new-user trigger and role helper, and enables profile access policies. Run `supabase/schema.sql` as well if the remaining core tables have not been installed.

For manager features, run `supabase/manager_admin.sql` after the core schema and profile repair migration. Create the intended manager account through normal sign-up, copy its UUID from Supabase → Authentication → Users, and run:

```sql
update public.profiles set role = 'manager' where id = 'YOUR_AUTH_USER_UUID';
```

The manager role inherits existing organizer/admin capabilities. The Manager Account Control panel provides a paginated directory of registered accounts (100 per page) and supports role assignment plus account suspension/restoration. Permanent account deletion is intentionally not exposed.

Deploy the Edge Functions after merging:

```bash
supabase functions deploy news-feed
supabase functions deploy eco-ai
supabase functions deploy manager-admin
```

The `manager-admin` function requires the standard `SUPABASE_URL`, `SUPABASE_ANON_KEY` (or `SUPABASE_PUBLISHABLE_KEY`) and `SUPABASE_SERVICE_ROLE_KEY` runtime secrets. It verifies the caller's session and manager/admin role server-side and records account changes in `manager_audit_logs`. Never expose the service-role key in frontend variables or source control.

A pull request does not apply SQL migrations to the live Supabase project or deploy Edge Functions. Apply the SQL and deployment steps in the Supabase project after reviewing and merging the code.
