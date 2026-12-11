# EcoHub AI roadmap

## Product direction
EcoAI should make the existing EcoHub platform more useful without replacing its community, volunteer, impact, learning or newsroom workflows. AI is an assistant: it may explain, draft, summarize and suggest. It must not certify contributions, publish content automatically, invent environmental impact, or make final moderation decisions.

## Phase 1 — EcoAI assistant and community chat
**Included in PR #17**
- Reusable EcoAI chat inside Eco+ Hub.
- Separate private assistant panel on the community discussion page.
- Explicit @EcoAI mention in a member's own discussion post or reply.
- Public replies stored separately, labelled as AI-generated, and hideable by moderators.
- Supabase Edge Function with server-side provider key, signed-in user verification, prompt limits and a database-enforced daily request cap.
- Private assistant conversation context held in the browser session rather than saved to the member profile.

**Launch dependencies**
- Apply supabase/eco_ai.sql after the existing community-chat SQL.
- Configure an eligible free-tier provider key as a Supabase Edge Function secret.
- Deploy the eco-ai Edge Function.
- Verify the complete flow in a staging Supabase project before enabling it publicly.

## Phase 2 — Community intelligence
**Implemented in PR #18**
- **Discussion summarizer:** members can request a short summary of a selected public thread, including its concern, ideas and constructive next step.
- **Topic discovery:** identify recurring qualitative themes across up to 20 recent public discussions without inventing counts or claiming statistical representativeness.
- **Bilingual helper:** translate a selected public post into Hindi, English or Punjabi while retaining the original.
- **Community action planner:** turn a selected thread into a draft plan with safe tasks, volunteer roles, permission checks and follow-up steps.
- **Community FAQ builder:** draft up to five questions and answers from recent public discussions, flagging gaps that need trusted local sources.
- All outputs are on-demand, temporary UI results; they are not automatically published or stored as facts.
AI only processes the selected public thread or a small sample of recent public top-level posts for community-wide insights. It never silently reads private messages.

## Phase 3 — Everyday sustainability tools
**Implemented in PR #19**
- **EcoScan:** image-based educational guidance for common visible household items, with confidence and local-rule caveats. JPG, PNG and WebP images up to 1.2 MB are accepted; the app does not store uploaded images.
- **Green Habit Coach:** flexible 7- or 14-day low-cost ideas for water, energy and food-waste awareness.
- **Campaign Creator:** draft campaign descriptions, volunteer calls and safe event checklists for human review.
- **EcoLearning Tutor:** level-adjusted explanations and short quizzes with a separate answer key.
- **Reuse Idea Generator:** safe, ordinary-item reuse and recycling suggestions with hazardous-item cautions.
- All tools reuse the authenticated EcoAI Edge Function and shared daily quota. Results are temporary and are not automatically published or treated as verified information.

## Phase 4 — Community action intelligence
**Implemented in PR #20**
- **Volunteer Match:** match selected interests, skills, availability and optional locality against currently published programs and upcoming published events only. Preferences are request-only and are not saved.
- **Impact Explainer:** explain aggregates calculated from verified drive records only; no generated impact values or unsupported causal claims.
- **Issue Report Assistant:** produce a neutral report draft for user review; it never submits the report or assigns blame.
- **News Briefing:** summarise selected RSS headline excerpts while retaining the original publisher link; it does not claim to summarise the full article.
- All four tools use the authenticated Edge Function and existing daily quota.

## Phase 4 — Volunteer and impact intelligence
**Implemented in the Phase 4 branch**
- **Volunteer Match:** compares the signed-in member's latest volunteer application preferences (interests, skills, availability and city) with upcoming published events. It suggests opportunities only; it never registers or selects a volunteer.
- **Impact Explainer:** explains aggregate totals computed exclusively from verified `drive_impact_records`; it does not infer unrecorded benefits or use pending submissions.
- **Issue Report Assistant:** helps turn a member's own notes into a neutral draft, suggested category and optional missing details. It never submits the report or changes report status.
- **News Briefing:** summarizes the headline and publisher-provided summary from a selected newsroom feed item, preserves the original publisher link, and clearly states that it has not independently verified the story.
- All tools use the existing authenticated `eco-ai` Edge Function and shared quota. No new provider key, paid service or database migration is introduced.

**Data boundaries**
- Volunteer matching reads only the signed-in member's latest volunteer application and published upcoming events. It excludes email, phone and private messages.
- Impact explanation uses verified drive records only and sends aggregate totals/category counts to the model.
- Report assistance uses only the text the member enters and does not automatically create a database record.
- News briefing uses only the selected feed item's title, publisher and feed summary. It does not fetch arbitrary URLs; the original HTTPS publisher URL is returned as a link.
- AI recommendations remain advisory. Organizers retain control over volunteer selection, report handling, verification and publication.

## Phase 5 — Organizer and accessibility tools
- **Organizer Copilot:** summarize authorized, aggregated campaign and volunteer activity; draft announcements for human approval.
- **Drive Planner:** draft schedules, task lists, volunteer roles and post-event follow-up plans.
- **Voice and accessibility mode:** optional speech input/output, simpler explanations and multilingual assistance.
- **Local knowledge retrieval:** answer from verified local authority guidance and approved EcoHub resources with source links.
- **Sustainability learning analytics:** identify learning topics that need better educational content, using aggregated and privacy-conscious signals.

## Architecture and operating rules
- Keep the existing React/Vite frontend and Supabase backend.
- Route model requests through authenticated Supabase Edge Functions. Never expose provider keys in browser code or VITE_* variables.
- Keep private assistant history local unless a future feature explicitly requires saving it and the member chooses to do so.
- Use the smallest context needed for each request. Do not send private profiles, precise home addresses, contact details, passwords or unrelated chat history to the model.
- Public AI replies must be labelled and moderated like other community content.
- Apply per-user quotas, request-size limits, output limits and clear service-unavailable messages.
- No paid fallback or automatic billing upgrade. If the free provider allowance is unavailable or exhausted, pause AI responses until an authorized project administrator reviews the configuration.
- Review the provider's data-use terms before launch. Provider free-tier prompts may be used to improve its services; do not submit confidential or sensitive information.
- An authorized adult/project administrator should handle provider-account setup where the provider's eligibility rules require it. Do not bypass age or account requirements.
- Keep a clear distinction between AI suggestions and verified EcoHub records. Human organizers retain responsibility for approvals, safety and publication.

## Suggested delivery sequence
1. Review and merge Phase 1 only after CI and staging checks pass.
2. Apply the SQL migration and deploy the Edge Function from the authorized Supabase project administrator account.
3. Test sign-in, rate limits, forum mentions, realtime rendering, moderator hiding, privacy messaging and free-tier exhaustion.
4. Gather member feedback before starting Phase 2.
5. Deliver later phases as separate, reviewable pull requests so each feature can be tested without destabilizing the existing site.
