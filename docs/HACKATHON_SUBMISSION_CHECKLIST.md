# SkillSprint hackathon submission checklist

Do not mark an item until it has been verified in the final public submission environment.

## Product

- [ ] Complete goal → diagnostic → route → evidence → evaluation → adaptation flow works.
- [ ] Public smoke test completed with the Kubernetes demo path.
- [ ] No secrets appear in source, logs, browser bundles, screenshots, or video.
- [ ] Public demo URL opens without authentication.
- [ ] `GET /api/health` returns the expected safe response.
- [ ] Desktop, laptop, tablet, and mobile layouts reviewed.
- [ ] Loading, timeout, usage-limit, provider-error, and retry states reviewed.
- [ ] “What changed and why” is understandable without narration.

## Repository

- [ ] Final branch is `hackathon/adaptive-skillsprint`.
- [ ] Final reviewed commit created.
- [ ] Submission tag created, if required.
- [ ] README renders correctly, including Mermaid.
- [ ] License decision reviewed and a license added if appropriate.
- [ ] Clean installation tested from a fresh checkout.
- [ ] `.env.example` contains only documented variables and empty/default values.
- [ ] `.env.local` is ignored and untracked.
- [ ] Lint, tests, TypeScript, production build, and diff checks pass.

## Deployment

- [ ] `OPENAI_API_KEY` configured server-side.
- [ ] `OPENAI_MODEL=gpt-5.6` configured.
- [ ] `NEXT_PUBLIC_ENABLE_DEMO_FIXTURES` intentionally configured.
- [ ] Fluid Compute or another platform configuration supports the 120-second route function.
- [ ] Deployment logs contain safe telemetry and no user evidence.
- [ ] Rate-limit limitations are understood for the public demo.

## Video

- [ ] Final video is under three minutes.
- [ ] Voice audio is clear and background noise is acceptable.
- [ ] UI text and demo actions are visible at the published resolution.
- [ ] The full adaptive loop is demonstrated.
- [ ] GPT-5.6 usage is explained accurately.
- [ ] Codex contribution is explained accurately.
- [ ] AI waiting time is edited honestly and not presented as instantaneous.
- [ ] Public video link works in a signed-out browser.

## Devpost

- [ ] Correct category selected.
- [ ] English description reviewed and pasted.
- [ ] Screenshots uploaded.
- [ ] Video URL added.
- [ ] Public repository URL added.
- [ ] Public demo URL added.
- [ ] Team members and roles verified.
- [ ] Required Session ID from `/feedback` added.
- [ ] All required materials are in English.
- [ ] No invented metrics, users, customers, or validation claims.
