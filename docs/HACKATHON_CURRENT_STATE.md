# SkillSprint hackathon current state

> Updated for final stabilization. The complete adaptive demo flow is implemented with five-stage guidance, resilient AI loading and error states, a health endpoint, deployment durations, and submission documentation.

## Implemented product flow

1. Capture a professional learning goal.
2. Generate three to five competency-oriented diagnostic questions with GPT-5.6.
3. Generate a structured profile and a three-to-four-sprint route.
4. Show the active sprint, activities, practical challenge, expected evidence, and weighted rubric.
5. Accept 20–15.000 characters of text, code, YAML, JSON, commands, or explanation.
6. Evaluate every rubric criterion through GPT-5.6 structured output.
7. Recalculate score, mastery, and supported adaptation decision in backend code.
8. Apply `CONTINUE`, `ADD_REMEDIATION`, or `REPEAT_CHALLENGE` through a pure route engine.
9. Show score, criterion feedback, strengths, gaps, and an explicit before/evaluation/after comparison.
10. Continue with the active next or remedial sprint in the updated route.

## Architecture

The Next.js App Router frontend keeps the complete journey in React memory. Presentational components remain under `components/`; reusable domain entities, Zod schemas, fixtures, evaluation normalization, and route adaptation live under `lib/domain/learning`.

The backend exposes:

- `POST /api/diagnostic-questions`;
- `POST /api/learning-routes`;
- `POST /api/evaluate-evidence`.
- `GET /api/health`.

All OpenAI operations share the native-fetch Responses API client in `lib/server/openai/responses.ts`. The endpoint is `https://api.openai.com/v1/responses`, the model is `process.env.OPENAI_MODEL?.trim() || "gpt-5.6"`, and the key is read only from `OPENAI_API_KEY` in server code. There is no model fallback.

## Authority boundaries

GPT-5.6 creates diagnostic content, learning content, and rubric-grounded formative judgments. It does not authorize route transitions. The evidence endpoint validates model output and independently recalculates:

- criterion coverage and identity;
- weighted score;
- mastery threshold;
- one of the three supported MVP decisions.

The endpoint returns only an evaluation and recommendation. The deterministic domain engine owns sprint completion, activation, remediation insertion, IDs, consecutive order, and route invariants.

## Safety controls

- API key and model configuration remain backend-only.
- Evidence is bounded, untrusted, separately delimited, JSON-encoded, and never executed.
- Full evidence, internal prompts, provider bodies, authorization headers, and secrets are excluded from errors and logs.
- Structured JSON Schema generation is followed by Zod and request-dependent validation.
- Safe error mapping covers invalid input, missing configuration, 401, 429, 5xx, network errors, missing/invalid content, schema failure, and timeout.
- Evidence evaluation uses a documented process-local five-requests-per-minute limit.
- Automated endpoint tests inject provider behavior and never call OpenAI.

## Current state and limitations

The differentiating hackathon flow is complete for a single browser session. State and attempt history disappear on refresh. There is no authentication, database, remote persistence, file upload, GitHub integration, repository evaluation, multimodality, certification, enterprise dashboard, or distributed rate limiting.

The original daily-route API branch and legacy UI helpers remain isolated for temporary compatibility. `INCREASE_DIFFICULTY` and `REDUCE_DIFFICULTY` remain domain enum values but have no MVP transition behavior.

## Demo fixture

The Kubernetes fixture targets CKA preparation. Its partial evidence has a correct three-replica Deployment and rolling update, an incorrect readiness port, and insufficient proof that unready Pods leave endpoints. The normalized fixture score is 70, producing `partial`, `ADD_REMEDIATION`, and an inserted readiness-probe sprint. A second successful evidence fixture supports `CONTINUE`.

## Next milestone

Deploy the stabilized build, execute the public smoke test, record the demo video, and submit the project to Devpost.
