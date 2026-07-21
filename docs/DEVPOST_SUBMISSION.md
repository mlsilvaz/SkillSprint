# Devpost submission draft

## Project name

SkillSprint

## Tagline

Evidence-based adaptive learning for professionals.

## Inspiration

Professionals can access endless tutorials, courses, and documentation, but access to content does not automatically become demonstrated capability. Learning plans are often generic, and most platforms advance people because they watched or read something rather than because they produced evidence. We wanted a learning loop that starts from a real professional goal, asks what the learner can already do, and changes the next step only after reviewing practical evidence.

## What it does

SkillSprint guides a learner through five visible stages. The learner defines a professional goal, answers an AI-generated diagnostic, receives a compact sprint route, completes a practical challenge, and submits text-based evidence such as code, configuration, commands, output, and explanation. GPT-5.6 evaluates that evidence against a visible rubric. The backend independently recalculates the score and mastery level, applies one supported route transition, and presents a before-and-after explanation of what changed and why.

## How we built it

SkillSprint is a Next.js App Router application written in TypeScript and React. GPT-5.6 is called through the OpenAI Responses API using strict JSON Schema Structured Outputs. Zod validates every request and model response. A shared server-side OpenAI client owns authentication, timeouts, incomplete-response handling, safe errors, and token telemetry.

The adaptive learning domain is separated from the UI. Pure backend functions normalize rubric scores, derive mastery thresholds, and allow only `CONTINUE`, `ADD_REMEDIATION`, or `REPEAT_CHALLENGE`. Another pure function applies the transition while preserving unique IDs, consecutive sprint order, and at most one active sprint.

Codex supported repository inspection, architecture and contract implementation, UI stabilization, automated testing, security review, and iterative timeout debugging. Product scope and final tradeoffs remained explicit human decisions.

## Challenges we ran into

### Route-generation timeout

The first complete GPT-5.6 route request consistently reached the application's 60-second timeout. We preserved GPT-5.6 and Structured Outputs, reduced route size, set low reasoning effort and low verbosity for that operation, lowered the maximum output to 8,000 tokens, added incomplete-response detection, and raised the route safety timeout to 120 seconds.

### Structured Outputs

The learning profile, sprints, activities, challenges, evidence expectations, and weighted rubrics form a deeply nested contract. Strict JSON Schema reduced ambiguity, while Zod and request-dependent checks remained necessary for business invariants such as exact goal preservation, available hours, practical activities, and rubric totals.

### Deterministic adaptation

We wanted GPT-5.6 to interpret evidence without giving a model authority over application state. The solution was to let the model provide criterion-level feedback, then independently calculate score, mastery, and the supported decision before applying a pure route transition.

### Prompt-injection safety

Goals, diagnostic answers, and evidence can contain instructions. We treat them as untrusted data, delimit them outside developer instructions, never execute submitted content, validate outputs, and exclude full user content from telemetry.

### Latency and demo clarity

Real AI operations can take tens of seconds. The final UX uses truthful rotating status messages, prevents double submission, preserves inputs on recoverable errors, and never shows a fake progress percentage.

## Accomplishments that we're proud of

- A complete goal-to-evidence-to-adaptation product loop.
- Rubric-based formative evidence evaluation.
- Explainable route changes with original sprint, evidence result, decision, and updated sprint.
- Deterministic authority over score, mastery, and route state.
- Strict schemas and broad automated coverage without real provider calls in tests.
- Server-side credentials, prompt-injection boundaries, rate limiting, safe error mapping, and safe telemetry.

## What we learned

Structured model output is most useful when paired with application-owned invariants. Evidence quality matters more than content completion for adaptive learning. Clear waiting states are part of correctness when AI latency is real. Finally, an explainable adaptation is easier to trust when the UI presents the evidence result and deterministic rule next to the route change.

## What's next

- Persistent learner journeys and attempt history.
- Specialized competency maps.
- GitHub-based evidence ingestion with explicit permissions.
- Team and enterprise learning programs.
- Mentor review and override workflows.
- Domain-specific rubric libraries.

## Built with

- OpenAI GPT-5.6
- OpenAI Responses API
- Codex
- Next.js App Router
- React
- TypeScript
- Zod
- Tailwind CSS
- Node.js test runner
- Vercel-compatible Node.js functions
