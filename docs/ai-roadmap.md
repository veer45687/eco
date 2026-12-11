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
- **Discussion summarizer:** members can request a short summary of a long public thread.
- **Topic clustering:** group similar public discussions by theme so repeated concerns are easier to find.
- **Bilingual community helper:** translate an individual public post or AI answer between supported languages while retaining the original.
- **Community action planner:** turn a selected thread into a draft checklist with roles, materials, permissions and follow-up tasks.
- **AI FAQ builder:** suggest answers to recurring questions using approved EcoHub learning resources.
AI must only process the selected public thread or content the member explicitly submits. It must not silently read private messages.

## Phase 3 — Everyday sustainability tools
- **EcoScan:** optional image-based educational guidance for common waste categories, with uncertainty and local collection-rule caveats.
- **Green Habit Coach:** practical, flexible weekly ideas for water, energy, reuse and food-waste reduction.
- **Campaign Creator:** draft campaign descriptions, volunteer calls, awareness captions and event checklists.
- **EcoLearning Tutor:** explain concepts at different levels, create short quizzes and provide hints before revealing solutions.
- **Reuse Idea Generator:** suggest safe ways to repair, reuse or responsibly recycle everyday items.

## Phase 4 — Volunteer and impact intelligence
- **Volunteer Match:** suggest opportunities using only the member's selected interests, skills, availability and chosen locality.
- **Impact Explainer:** explain verified dashboard records and trends in plain language; never estimate or fabricate unverified results.
- **Issue Report Assistant:** help clarify a report, categorize it and identify missing non-sensitive details before submission.
- **News Briefing:** summarize selected newsroom articles, preserve publisher links and distinguish article facts from AI explanations.
Volunteer selection, report status, contribution verification and EcoPoints remain controlled by existing database rules and authorized humans.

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
