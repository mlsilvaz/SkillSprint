# AI diagnostic and sprint route

## Functional flow

```text
Learning Goal
→ GPT-5.6 diagnostic questions
→ Diagnostic answers
→ GPT-5.6 diagnostic profile
→ Structured learning route
→ Active sprint and practical challenge
```

The phase is intentionally split into two HTTP operations. Questions are generated first so the learner can supply evidence of their starting point before a route is designed.

## API contracts

### Generate diagnostic questions

`POST /api/diagnostic-questions`

```ts
type GenerateDiagnosticRequest = {
  goal: LearningGoal;
};

type GenerateDiagnosticResponse = {
  questions: DiagnosticQuestion[];
};
```

The request is validated with `generateDiagnosticRequestSchema`. The response must contain three to five uniquely identified questions and include conceptual, scenario, and self-assessment coverage.

### Generate diagnostic profile and route

`POST /api/learning-routes`

```ts
type GenerateLearningRouteRequest = {
  goal: LearningGoal;
  answers: DiagnosticAnswer[];
};

type GenerateLearningRouteResponse = {
  profile: LearningProfile;
  route: LearningRoute;
};
```

The adaptive contract is the primary branch. A strict, structurally distinct Zod schema preserves the old daily-route request and response for temporary compatibility. No optional-field heuristic selects between them.

## Architecture

### UI

`app/page.tsx` owns a grouped in-memory learning journey:

- current step;
- validated learning goal;
- generated questions;
- answers keyed by question ID;
- diagnostic profile;
- sprint route;
- loading and user-facing error state.

The three screens are implemented by `LearningGoalForm`, `DiagnosticForm`, and `LearningRouteView`. `DiagnosticSummary` and `SprintCard` keep the route presentation focused and reusable for the future evidence phase.

Legacy `LearningForm`, `Dashboard`, `ModuleDetail`, and `ProgressBar` components remain in the repository for compatibility, but the primary page no longer renders them.

### Domain and validation

The implementation reuses `lib/domain/learning`:

- `entities.ts` owns domain types and closed enumerations.
- `contracts.ts` owns request and response contracts.
- `schemas.ts` owns Zod validation and cross-field invariants.
- `legacy-adapter.ts` remains available to old UI consumers.
- `fixtures/kubernetes.ts` supplies deterministic demo and test data.

The phase adds API-level schemas without duplicating domain entities. Generated routes additionally enforce three or four sprints, first sprint active, later sprints locked, two or three activities per sprint, consecutive order, unique IDs, and valid rubrics.

### OpenAI boundary

`lib/server/openai/responses.ts` centralizes:

- the Responses API endpoint;
- server-only environment lookup;
- `OPENAI_MODEL` with the `gpt-5.6` default;
- timeout and abort behavior;
- status-to-safe-message mapping;
- output-text extraction;
- JSON parsing;
- structured-output request construction;
- safe technical logging with operation, status, category, and `x-request-id`.

`lib/server/learning/prompts.ts` contains pure prompt builders. `lib/server/learning/validation.ts` performs post-generation deterministic checks. `lib/server/learning/legacy.ts` isolates the temporary daily-route contract.

## Responsibility of GPT-5.6

GPT-5.6:

- creates goal-specific diagnostic questions;
- estimates the learner’s level from answers rather than copying the declared level;
- identifies concrete strengths, gaps, and priority competencies;
- proposes activities and practical challenges;
- produces a structured route within the supplied schema.

GPT-5.6 does not authorize state transitions or bypass backend rules. Model output remains untrusted until it passes Zod and request-dependent checks.

## Backend validation

The backend independently verifies:

- request lengths, enumerations, numeric ranges, answer bounds, and question count;
- output shape through the same Zod domain schemas used by tests;
- unique IDs and consecutive sprint order;
- exactly one active first sprint and locked later sprints;
- rubric totals of 100;
- at least one practical activity per sprint;
- total sprint hours do not exceed the requested capacity;
- the model preserved the exact learning goal, skill, duration, and server-provided creation timestamp.

JSON Schema constrains model generation. Zod and deterministic comparisons remain separate controls after generation.

## Untrusted data treatment

The learning goal and answers are serialized into explicit `<LEARNING_GOAL>` and `<DIAGNOSTIC_ANSWERS>` blocks. Developer instructions state that embedded instructions must not be followed. User values never become part of the developer instruction string.

Prompts are never included in API responses or browser state. Error responses do not contain provider bodies, authorization headers, stack traces, environment values, or account details.

## Timeouts and errors

- Diagnostic generation timeout: 30 seconds.
- Route generation timeout: 60 seconds.
- Legacy route timeout: 60 seconds.

Both endpoints distinguish invalid input, missing configuration, unauthorized key, incompatible request, rate limit/quota, timeout, temporary OpenAI error, network error, invalid OpenAI response JSON, missing content, invalid generated JSON, and schema validation failure.

No alternate model or simulated route is returned after failure.

## Current limitations

- State is held only in React memory and is lost on refresh.
- There is no authentication, persistence, or learner history.
- Diagnostic questions and routes require live OpenAI access.
- Practical evidence is handled by the phase-three `/api/evaluate-evidence` flow documented in `EVIDENCE_EVALUATION_AND_ADAPTATION.md`.
- Evaluation and adaptation now run in memory; neither is persisted remotely.
- The legacy daily API branch remains temporarily available.

## Evaluation and adaptation follow-up

Evidence submission, structured rubric evaluation, deterministic mastery, transition checks, and explainable adaptation are implemented. A later phase should add durable, auditable persistence without allowing the model to mutate route state directly.
