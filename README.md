# EcoHub

A community-powered sustainability platform built with React, Vite and Supabase.

## Deployment model

- **Source control:** GitHub repository `veer45687/eco`
- **Frontend hosting:** GitHub Pages, deployed automatically by GitHub Actions
- **Backend:** Supabase Auth + PostgreSQL (not hosted on GitHub Pages)
- **Development:** Run locally with Vite

## Run locally

1. Install Node.js 20 or later.
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase Project URL and publishable/anon key.
6. Run `npm run dev`.

## Configure Supabase

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy the Project URL and publishable (or legacy anon) key into `.env.local`.
4. In Supabase Auth, configure the site URL and allowed redirect URLs for your local URL and GitHub Pages URL.

Only use the Supabase publishable/anon key in browser code. **Never put the service-role key in frontend code, GitHub Actions variables, or a public repository.** Enable Row Level Security and review the policies before real users submit data.

## Configure GitHub deployment

In the GitHub repository:

1. Open **Settings → Secrets and variables → Actions**.
2. Add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the Vite site and publishes `dist/`.

The expected Pages URL is `https://veer45687.github.io/eco/`. It becomes available after the first successful workflow and Pages setup.

## Included features

- Six sustainability pillars
- Supabase email/password sign-in and sign-up
- Volunteer application form
- Environmental issue reporting
- Electricity and water-saving estimators
- Responsive dashboard-style landing page

This is a project foundation. Organizer moderation, map discovery, private storage, verified attendance, certificates and production-grade role administration require further implementation and security testing before public use.
