# SkillSprint

> Evidence-based adaptive learning for professionals.

SkillSprint turns a professional goal into a practical learning route that changes only after the learner submits evidence. GPT-5.6 creates the diagnostic, route, challenges, rubrics, and formative evaluation; deterministic backend rules retain authority over scores, mastery, and route transitions.

## Problem

Professionals have access to more learning content than ever, but consuming content does not prove that they can apply a skill. Generic course lists also ignore the learner's starting point and rarely explain how demonstrated strengths or gaps should change the next step.

## Solution

SkillSprint closes the loop between learning and demonstrated capability:

```text
Goal → Diagnostic → Sprint → Evidence → Evaluation → Adaptation
```

The learner defines a goal, completes an AI-generated diagnostic, reviews a sprint route, completes a practical challenge, submits evidence, and receives rubric-grounded feedback. The application then applies a deterministic transition and explains what changed and why.

## Key features

- AI diagnostic tailored to a professional goal.
- Compact, sprint-based learning routes.
- Practical challenges with explicit expected evidence and weighted rubrics.
- Evidence-based formative assessment.
- Deterministic score normalization, mastery thresholds, and adaptation.
- Explainable before/evidence/decision/after comparison.
- Structured Outputs, Zod validation, prompt-injection boundaries, safe errors, and safe telemetry.
- Five-stage demo flow with accessible loading, retry, focus, and progress states.

## How GPT-5.6 is used

SkillSprint uses `gpt-5.6` through the OpenAI Responses API for:

- diagnostic question generation;
- learning profile generation;
- sprint route generation;
- challenge and rubric generation;
- evidence evaluation;
- strength and gap detection.

Every model response uses strict JSON Schema Structured Outputs and is validated again with Zod. For evidence evaluation, the backend recalculates the weighted score, derives mastery, and limits adaptation to `CONTINUE`, `ADD_REMEDIATION`, or `REPEAT_CHALLENGE`. There is no model fallback and no simulated production response.

## How Codex was used

Codex collaborated on the implementation by inspecting the existing repository, proposing bounded changes, editing the domain model and API contracts, implementing endpoints and UI states, creating automated tests, reviewing security boundaries, and diagnosing the initial route-generation timeout. Product constraints and final scope remained explicit project decisions; Codex did not autonomously define all product choices.

## Architecture

```mermaid
flowchart LR
    UI[Next.js UI] --> DQ[Diagnostic API]
    UI --> LR[Learning Route API]
    UI --> EE[Evidence Evaluation API]
    UI --> HC[Health API]
    DQ --> RC[Shared Responses API client]
    LR --> RC
    EE --> RC
    RC --> GPT[GPT-5.6]
    DQ --> Z[Strict JSON Schema + Zod]
    LR --> Z
    EE --> Z
    EE --> N[Score and mastery normalization]
    N --> A[Deterministic adaptation engine]
    A --> UI
```

The browser owns the current demo journey in React memory. The server owns OpenAI credentials, provider calls, output validation, score normalization, and safe telemetry. Pure domain functions own route transitions and invariants.

## Getting started

Requirements:

- Node.js 20 or newer.
- An OpenAI API key with access to `gpt-5.6`.

Install and create the local environment file:

```powershell
npm install
Copy-Item .env.example .env.local
```

Configure `.env.local` without committing it:

```env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-5.6
NEXT_PUBLIC_ENABLE_DEMO_FIXTURES=false
```

Start the application:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The optional evidence fixture can be enabled only during local development; it remains disabled by default and still calls the real GPT-5.6 evaluation endpoint.

Run validation:

```powershell
npm run lint
npm test
npx tsc --noEmit --ignoreDeprecations 6.0 --incremental false
npm run build
```

## API endpoints

| Endpoint | Purpose | Function limit |
| --- | --- | ---: |
| `POST /api/diagnostic-questions` | Generate 3–5 diagnostic questions | 45 s |
| `POST /api/learning-routes` | Generate the learning profile and 3–4 sprint route | 120 s |
| `POST /api/evaluate-evidence` | Evaluate the active challenge and recommend an adaptation | 60 s |
| `GET /api/health` | Report service health and a boolean configuration state without calling OpenAI | 5 s |

Application-level OpenAI timeouts remain 30 seconds for diagnostic questions, 120 seconds for route generation, and 45 seconds for evidence evaluation.

## Deployment

The project is prepared for Vercel's Next.js Node.js runtime. Route Handlers declare `maxDuration` in code. Current Vercel Fluid Compute limits support the 120-second route request, including on Hobby; verify that Fluid Compute is enabled for older projects because non-Fluid Hobby limits can be lower. See the official [maximum duration configuration](https://vercel.com/docs/functions/configuring-functions/duration) and [function limits](https://vercel.com/docs/functions/limitations).

Set all three environment variables in the deployment dashboard. `OPENAI_API_KEY` and `OPENAI_MODEL` are server-side. `NEXT_PUBLIC_ENABLE_DEMO_FIXTURES` is intentionally public because it controls only non-secret development UI.

The current rate limiter is process-local and provides basic demo protection only. It is not a distributed control and must not be treated as critical shared state.

## Security

- The OpenAI API key is read only in server modules and never returned to the browser.
- Responses use strict Structured Outputs followed by Zod validation.
- User goals, diagnostic answers, and evidence are delimited as untrusted content.
- Submitted code, YAML, JSON, and commands are displayed as text and never executed.
- Weighted scores, mastery, and supported transitions are recalculated deterministically.
- Evidence is bounded to 20–15,000 characters.
- Evidence evaluation has a basic process-local rate limit.
- Logs contain operation metadata and token counts, not prompts, evidence, headers, secrets, or full model responses.
- Public errors use stable, non-sensitive codes and user-oriented messages.

## Limitations

- No authentication or database.
- No remote persistence; React state is lost on refresh.
- No file upload, GitHub integration, multimodality, or repository execution.
- Rate limiting is local to one server process.
- Feedback is formative and does not constitute certification or academic accreditation.
- A real deployment smoke test still depends on provider availability and account quota.

## Hackathon scope

The hackathon build includes the complete goal-to-adaptation loop: adaptive domain contracts, GPT-5.6 Responses API integration, strict schemas, diagnostic and route generation, evidence evaluation, deterministic adaptation, explainable comparison, safe telemetry, responsive UX states, automated tests, and deployment documentation.

Future ideas such as persistence, authentication, specialized competency maps, GitHub evidence, mentor collaboration, and enterprise controls are intentionally outside this submission.

## Submission documents

- [Devpost draft](docs/DEVPOST_SUBMISSION.md)
- [2:30 video script](docs/VIDEO_SCRIPT.md)
- [Hackathon submission checklist](docs/HACKATHON_SUBMISSION_CHECKLIST.md)
- [Current technical state](docs/HACKATHON_CURRENT_STATE.md)
