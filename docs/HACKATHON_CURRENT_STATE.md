# SkillSprint hackathon current state

> Updated after phase 2. SkillSprint now implements AI-generated diagnostic questions, diagnostic interpretation, and sprint-route generation. The original daily-route API remains only as a typed compatibility branch.

## Current architecture

### Frontend

SkillSprint is a single-page Next.js App Router application. `app/page.tsx` owns an in-memory three-step journey: goal, diagnostic, and sprint route. Presentational components live in `components/`, while domain types, schemas, fixtures, and server helpers live under `lib/`.

The interface uses React 19, Tailwind CSS 4 utility classes, and a small global stylesheet. There is no external state-management library.

### Backend

The backend currently consists of two App Router route handlers:

- `POST /api/diagnostic-questions` in `app/api/diagnostic-questions/route.ts`.
- `POST /api/learning-routes` in `app/api/learning-routes/route.ts`.

Shared server modules build prompts, call OpenAI, extract structured output, map errors, and perform request-dependent validation. There are no repository or persistence layers.

### OpenAI integration

Both routes call `https://api.openai.com/v1/responses` through a shared native-fetch helper. They do not use the OpenAI SDK. The model is read from `OPENAI_MODEL` and defaults to `gpt-5.6`; `OPENAI_API_KEY` is read only in server code.

### State management

All product state is local React state in `app/page.tsx`: current step, goal, questions, answers, profile, sprint route, validation errors, loading operation, and request error. Reloading the browser resets the complete experience.

### Persistence

There is no database, browser storage, file storage, cache, user account, or server-side session. The generated route exists only in memory in the current browser tab.

### Deployment assumptions

The project expects Node.js 20 or newer and a Next.js-compatible server deployment with outbound HTTPS access to OpenAI. Production must provide `OPENAI_API_KEY` and should explicitly set `OPENAI_MODEL=gpt-5.6`. No Docker, infrastructure-as-code, CI workflow, or hosting configuration is present.

### Dependencies and project tooling

The audited application uses Next.js 16.2.10, React 19.2.7, Tailwind CSS 4.3.3, TypeScript 6.0.3, and ESLint 9.39.5. The repository initially exposed `dev`, `build`, `start`, and `lint` scripts. TypeScript runs in strict, no-emit, incremental mode with bundler resolution and the `@/*` path alias. ESLint extends the Next.js Core Web Vitals and TypeScript configurations.

No test files, test framework, or `test` script existed at the start of the audit. This phase adds Zod for runtime domain validation and uses Node.js’s built-in test runner with `tsx` for TypeScript execution rather than introducing a larger test framework.

## Existing user flow

1. The user opens the landing screen and selects “Crear mi ruta”.
2. The form collects skill, professional goal, declared level, weekly hours, duration in weeks, and learning preference.
3. The frontend and backend validate the goal and request three to five diagnostic questions.
4. The user answers every conceptual, scenario, and self-assessment question in text and may return to edit the goal without losing state.
5. The frontend sends the validated goal and answers to `/api/learning-routes`.
6. GPT-5.6 produces one diagnostic profile and one structured sprint route.
7. The backend validates the model output with Zod and request-dependent rules.
8. The UI shows estimated level, strengths, gaps, priorities, route competencies, all sprint summaries, and full detail for the first active sprint.
9. Evidence submission, evaluation, adaptation, and persistence do not exist yet.

## Existing API contracts

### `POST /api/diagnostic-questions`

Request:

```ts
type GenerateDiagnosticRequest = { goal: LearningGoal };
```

Successful response:

```ts
type GenerateDiagnosticResponse = { questions: DiagnosticQuestion[] };
```

### `POST /api/learning-routes`

Primary request and response:

```ts
type GenerateLearningRouteRequest = { goal: LearningGoal; answers: DiagnosticAnswer[] };
type GenerateLearningRouteResponse = { profile: LearningProfile; route: LearningRoute };
```

The endpoint also recognizes the strict legacy daily request and returns `{ route, source: "ai" }` for that branch. The primary UI no longer uses the legacy branch.

Error response:

```ts
type ErrorResponse = { error: string };
```

Current status behavior:

- `400` for malformed JSON or invalid form values.
- `500` when server-side OpenAI configuration is missing.
- `502` for incompatible OpenAI requests, network errors, invalid upstream JSON, missing output, invalid generated JSON, or schema failure.
- `503` for rate limits, quota, and temporary OpenAI errors.
- `504` for OpenAI timeouts.

The frontend parses both successful adaptive responses with the shared Zod schemas and treats non-success or malformed responses as visible functional errors.

## Existing OpenAI integration

- **Files:** `app/api/diagnostic-questions/route.ts`, `app/api/learning-routes/route.ts`, and shared helpers under `lib/server/`.
- **Endpoint:** `https://api.openai.com/v1/responses`.
- **Model:** `process.env.OPENAI_MODEL?.trim() || "gpt-5.6"`.
- **Authentication:** `Authorization: Bearer <OPENAI_API_KEY>`, constructed only in the server route.
- **Prompts:** developer and user messages are separated. Goal and answer values are serialized inside explicit untrusted-data delimiters.
- **Request shape:** `model`, message-array `input`, bounded `max_output_tokens`, and `text.format` configured as strict `json_schema`.
- **Structured output:** JSON schemas are derived from the existing Zod contracts; cross-field rules remain backend refinements.
- **Response extraction:** the handler first checks `output_text`, then searches response `output[].content[].text`.
- **Post-processing:** extracted text is parsed with `JSON.parse`, checked with Zod, and compared with the original request for goal preservation, duration, capacity, practical activity coverage, status, and server timestamp.
- **Timeouts:** 30 seconds for questions and 60 seconds for route generation.
- **Errors:** safe messages are returned to the browser. Server logs include a failure category, HTTP status when available, and OpenAI request ID, without secrets or full provider bodies.
- **Dependencies:** native `fetch` and Next.js `NextResponse`; no OpenAI client dependency.

## Current strengths

- The current UI and API contract are small and easy to trace end to end.
- Both client and server validate the new goal, diagnostic, and route contracts.
- OpenAI credentials remain server-side and `.env.local` is ignored by Git.
- The integration already uses Responses API structured outputs.
- Generated routes receive deterministic post-generation validation before reaching the UI.
- Error messages are visible to the user and avoid leaking provider secrets.
- UI types are explicit and reused across components.
- The sprint-native UI consumes the adaptive domain directly while a strict legacy branch remains isolated.

## Current gaps

- There is no evidence capture, evaluation endpoint, mastery progression, or adaptation engine.
- The application cannot explain why a future sprint changed.
- There is no persistence, route identity, learner identity, or resume behavior.
- Current legacy components and demo helpers remain in the repository but are no longer rendered by the primary page.

## Technical risks

### Coupling

`app/page.tsx` still coordinates the in-memory journey and API calls. Server concerns are now split across prompts, provider transport, validation, legacy compatibility, and thin route handlers. A later evidence phase should avoid growing the page into a workflow engine.

### Type boundaries

The adaptive HTTP boundaries use dedicated TypeScript contracts and Zod schemas in both backend and frontend. The legacy branch remains separately typed.

### Validation

OpenAI JSON schemas are derived from Zod. Refinements such as unique IDs, active status, order, rubric totals, and request-dependent capacity are intentionally enforced again after generation.

### Non-persistent state

A refresh discards the goal, questions, answers, profile, route, and errors. Evidence-based adaptation will require durable route, sprint, evaluation, and decision records in a later phase.

### Generated JSON

Structured outputs reduce malformed responses but do not establish business validity by themselves. Rubric totals, unique sprint IDs, active-sprint count, order, and supported adaptation decisions must remain deterministic backend checks.

### UI compatibility

The primary screen now consumes the adaptive model directly. The old daily components and `adaptLearningRouteToCurrentUi` remain as a temporary compatibility layer for external or legacy consumers.

### Operational risks

- Dependencies are declared as `latest`, so clean installs can introduce unplanned breaking changes.
- Request cancellation and timeout exist, but application-level rate limiting and retry policy do not.
- There is no automated deployment validation or production observability beyond server error logs.
- TypeScript 6 reports the existing `baseUrl` option as deprecated during a direct `tsc` run unless the deprecation is explicitly ignored.
- The dependency installation audit reports two moderate vulnerabilities; automatic force-upgrades were not applied because they may introduce unrelated breaking changes.

## Recommended implementation sequence

1. Add practical evidence submission linked to route, sprint, challenge, and criterion IDs.
2. Implement the evaluation endpoint with structured GPT-5.6 output and deterministic rubric validation.
3. Implement an adaptation application service that accepts only supported decisions and records before/after state.
4. Introduce durable storage for goals, profiles, routes, sprint status, evidence, evaluations, and adaptation history.
5. Update the UI incrementally for evidence capture, evaluation feedback, and adaptation explanations.
6. Add integration tests, model-output fixtures, observability, rate controls, and deployment checks before production use.
