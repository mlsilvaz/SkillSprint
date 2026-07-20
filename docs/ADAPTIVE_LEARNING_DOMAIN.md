# Adaptive learning domain

## Purpose

The adaptive learning domain represents a professional objective as an executable sequence of learning sprints. It separates learner intent, diagnostic evidence, planned work, practical evidence criteria, evaluation, and adaptation decisions so that each boundary can be validated and persisted independently in future phases.

The implementation lives in `lib/domain/learning/` because the current repository already uses `lib/` for application types and reusable logic. The adaptive model is isolated in a subdomain rather than replacing the active UI types.

## Domain flow

```mermaid
flowchart TD
    A[Learning Goal] --> B[Diagnostic Questions]
    B --> C[Diagnostic Answers]
    C --> D[Diagnostic Result]
    D --> E[Learning Profile]
    E --> F[Learning Route]
    F --> G[Active Sprint]
    G --> H[Practical Challenge]
    H --> I[Evidence]
    I --> J[Evaluation]
    J --> K[Adaptation Decision]
    K --> L[Adapted Route]
```

The application now implements evidence evaluation and deterministic in-memory route adaptation. Remote persistence remains a future phase.

## Entities and relationships

### LearningGoal

Captures the user’s skill, professional outcome, declared level, weekly capacity, intended duration, and preferred learning balance. It is the input to diagnostic generation.

### DiagnosticQuestion and DiagnosticAnswer

A diagnostic question measures a conceptual, scenario-based, or self-assessed competency. Answers reference questions by ID so question order does not become an implicit contract.

### DiagnosticResult and LearningProfile

The diagnostic result records the estimated level, strengths, gaps, priorities, and summary. A learning profile combines the original goal with this result; it preserves the difference between what the learner declared and what the diagnostic estimated.

### LearningActivity

An activity is an executable unit with an ID, title, description, closed activity type, estimated duration, and observable expected outcome.

### EvaluationCriterion and PracticalChallenge

A practical challenge defines its context, instructions, expected evidence, and rubric. Each rubric criterion has an explicit weight. The complete rubric must total 100 so evaluation scores can be interpreted consistently.

### Sprint

A sprint groups activities and one practical challenge around a competency. Its order and lifecycle status make it suitable for deterministic progression and future persistence.

### LearningRoute

A route identifies the target skill, final outcome, competencies, creation time, and ordered sprints. GPT-generated routes contain three or four compact sprints; in-memory adapted routes may grow to twelve when remediations are inserted.

### Evaluation

An evaluation captures an overall score, mastery classification, scores for each rubric criterion, strengths, gaps, learner-facing feedback, and a supported adaptation recommendation.

### AdaptationResult

An adaptation result records the decision, reason, target competency, originating gaps, recommended action, optional completion flag, and both the original and adapted next sprint when available. Keeping before-and-after values makes decisions explainable and auditable.

## Enumerations

- `DeclaredLevel`: `beginner`, `intermediate`, `advanced`.
- `LearningPreference`: `practice_first`, `theory_first`, `balanced`.
- `EstimatedLevel`: `beginner`, `intermediate`, `advanced`.
- `DiagnosticQuestionType`: `conceptual`, `scenario`, `self_assessment`.
- `ActivityType`: `reading`, `practice`, `lab`, `code`, `case_study`, `explanation`, `mini_project`.
- `SprintStatus`: `locked`, `active`, `completed`, `remediation`.
- `MasteryLevel`: `not_mastered`, `partial`, `mastered`.
- `AdaptationDecision`: `CONTINUE`, `ADD_REMEDIATION`, `REPEAT_CHALLENGE`, `INCREASE_DIFFICULTY`, `REDUCE_DIFFICULTY`.

The arrays defining these values in `entities.ts` are also consumed by the schemas, preventing type and runtime-enum drift.

## Invariants

- Goal skill length is 3–120 characters and professional goal length is 10–500 characters.
- Weekly capacity is an integer from 1 through 40 hours.
- Route duration is an integer from 1 through 24 weeks.
- Activity duration is a positive integer and required activity text cannot be blank.
- A challenge has instructions, expected evidence, and at least one rubric criterion.
- Every criterion weight is between 1 and 100 and the complete rubric totals 100.
- Sprint order and estimated hours are positive; every sprint contains two to five activities and one challenge.
- A generated route contains three or four sprints; an adapted route contains one through twelve.
- Sprint IDs are unique within a route.
- Sprint orders are unique, consecutive, and begin at 1.
- At most one sprint is `active`.
- Evaluation and criterion scores are between 0 and 100.
- Adaptation decisions are limited to the supported closed enumeration.

These invariants are implemented by Zod schemas in `schemas.ts`. TypeScript types alone do not validate API input or model output.

## Contract separation

- `entities.ts`: domain entities and closed enumerations.
- `schemas.ts`: runtime validation and cross-field invariants.
- `contracts.ts`: request and response shapes for diagnostic, route generation, and evidence evaluation APIs.
- `evaluation.ts`: weighted-score normalization, mastery thresholds, and supported-decision derivation.
- `adaptation-engine.ts`: pure route transitions and remedial sprint insertion.
- `legacy-adapter.ts`: temporary conversion from the sprint route to the current daily dashboard contract.
- `fixtures/`: development and test data only; no production logic imports it.

## Personalization versus adaptation

Personalization creates the initial plan from known context: professional goal, declared level, capacity, preference, and diagnostic answers.

Adaptation happens after performance evidence exists. It compares submitted evidence with an explicit rubric, identifies demonstrated strengths and gaps, and recommends a supported change to subsequent work. Rewording a plan based only on preferences is personalization, not adaptation.

## Responsibility of GPT-5.6

GPT-5.6 can assist with:

- generating relevant diagnostic questions;
- interpreting free-text diagnostic answers;
- proposing a structured route that satisfies the domain schema;
- evaluating evidence against the provided rubric;
- identifying likely strengths and gaps;
- recommending one supported adaptation and explaining why.

GPT output is untrusted input at the application boundary. A structured response still requires schema and business-rule validation.

## Responsibility of the deterministic backend

The backend remains authoritative for:

- validating all request and response contracts;
- enforcing score ranges, rubric totals, unique identifiers, sprint order, and active-sprint limits;
- verifying that referenced route, sprint, challenge, and criterion IDs exist;
- deciding whether a state transition is allowed;
- applying only supported adaptation decisions;
- preserving the original and adapted sprint for auditability;
- persisting evidence and decisions atomically in a later phase;
- preventing a model recommendation from bypassing product policy.

> GPT-5.6 may recommend an adaptation.
> The application backend validates and applies only supported decisions.

## Compatibility with legacy application code

The primary UI now consumes the adaptive sprint contract directly. The older contract represents a route as daily modules with string activities and remains intentionally separate.

`adaptLearningRouteToCurrentUi` maps a validated adaptive route into the legacy display contract. It remains a temporary compatibility boundary and is not used by the primary sprint UI.

## Implemented application flow

1. Accept and validate a learning goal.
2. Ask GPT-5.6 for diagnostic questions under `GenerateDiagnosticResponse`.
3. Collect answers and generate a validated diagnostic result and sprint route.
4. Activate exactly one sprint and present its activities and challenge.
5. Accept evidence linked to the route, sprint, and challenge.
6. Ask GPT-5.6 for a rubric-based evaluation and supported recommendation.
7. Validate references, scores, rubric alignment, decision, and state transition deterministically.
8. Apply or reject the recommendation and retain the explanation and before/after state in React memory.
9. Present the adapted next sprint and explain the change to the learner.
