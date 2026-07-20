# Evidence evaluation and adaptation

## Complete flow

```text
Active Sprint
→ Practical Challenge
→ Untrusted User Evidence
→ GPT-5.6 Responses API structured evaluation
→ Zod and rubric validation
→ Backend score, mastery, and decision normalization
→ Deterministic route adaptation
→ Explainable before/evaluation/after UI
```

`POST /api/evaluate-evidence` evaluates one active sprint. It returns a formative evaluation and an adaptation recommendation, but never accepts or returns a model-mutated route. `app/page.tsx` applies the pure domain engine to the route already held in React memory.

## Contracts

```ts
type EvaluateEvidenceRequest = {
  routeId: string;
  sprintId: string;
  skill: string;
  professionalGoal: string;
  sprint: Sprint;
  evidence: string;
};

type EvaluateEvidenceResponse = {
  evaluation: Evaluation;
  adaptation: AdaptationResult;
};
```

The request sends the evaluated sprint, not the complete route. Zod verifies that `sprintId` matches `sprint.id`, the sprint is active, the challenge and rubric are valid, rubric weights total 100, and evidence contains 20–15.000 characters.

`AdaptationResult` explains the decision, reason, target competency, originating gaps, original next sprint, adapted next sprint, recommended action, and optional route completion.

## Model recommendation versus backend authority

GPT-5.6 returns an `Evaluation` through the Responses API with strict structured output. The model supplies criterion-level judgment, strengths, gaps, feedback, and a recommendation. The backend then:

1. Validates the full structure with Zod.
2. Rejects unknown, duplicate, or missing rubric criteria.
3. Reorders criteria to match the server-provided rubric.
4. Recalculates the weighted score.
5. Derives mastery using fixed thresholds.
6. Derives the supported adaptation decision.
7. Builds the safe `AdaptationResult` recommendation.

A declared total differing by at least ten points produces a technical warning containing only numerical scores and the provider request ID. GPT never controls sprint identity, order, state, or insertion.

## Weighted score and mastery

```text
weightedScore = sum(criterionScore × criterionWeight) / 100
```

The application rounds the weighted result to the nearest integer.

| Score | Mastery | Applied decision |
| --- | --- | --- |
| 0–49 | `not_mastered` | `REPEAT_CHALLENGE` |
| 50–79 | `partial` | `ADD_REMEDIATION` |
| 80–100 | `mastered` | `CONTINUE` |

`deriveMastery`, `deriveAdaptationDecision`, `validateAndNormalizeEvaluation`, and `applyAdaptation` are pure and covered without network access.

## Adaptation rules

### `CONTINUE`

The evaluated sprint becomes `completed`; the next locked sprint becomes `active`. If there is no next sprint, the result marks the route complete.

### `REPEAT_CHALLENGE`

The evaluated sprint remains `active`; no future sprint is activated. Feedback and gaps explain what the next attempt must address.

### `ADD_REMEDIATION`

The evaluated sprint becomes `completed`. The engine inserts one active remedial sprint immediately after it, shifts later orders, and keeps the original next sprint locked. The remedial sprint targets only the first reported gap, lasts 1.5 hours, contains two activities, and includes a challenge with a 100-point rubric.

The existing `INCREASE_DIFFICULTY` and `REDUCE_DIFFICULTY` enum values remain recognized by domain validation for future work, but the MVP engine never applies them. It safely recalculates one of the three supported decisions from the score.

## Route invariants

After every transition, `learningRouteSchema` verifies:

- consecutive orders starting at one;
- unique sprint IDs;
- no more than one active sprint;
- valid activities, challenges, expected evidence, and rubric totals;
- a bounded adapted route size.

New GPT-generated routes are limited to three or four compact sprints. Adapted routes may grow up to twelve to accommodate remediation without deleting original future sprints.

## Prompt-injection protection

The developer message declares evidence untrusted and prohibits it from changing rubric, scoring, decisions, instructions, or JSON shape. Learning context, challenge, rubric, and evidence are serialized into separate delimiters:

```text
<CHALLENGE>...</CHALLENGE>
<RUBRIC>...</RUBRIC>
<UNTRUSTED_USER_EVIDENCE>...</UNTRUSTED_USER_EVIDENCE>
```

Evidence is JSON-encoded inside its block, never executed, never interpolated into developer instructions, never returned in errors, and never logged in full.

## UI and state

`EvidenceSubmissionForm` shows challenge context, expected evidence, rubric, character count, privacy notice, errors, loading state, and attempts. `EvaluationResult` shows the normalized score, mastery, criterion feedback, strengths, gaps, overall feedback, and formative-use disclaimer. `AdaptationComparison` presents the original next sprint, detected gap and decision, and updated next action.

React state retains the current evidence draft, last submitted evidence, evaluation, applied adaptation, route before adaptation, updated route, last evaluated sprint, error/loading state, and per-sprint attempt counts. Recoverable failures preserve the textarea.

## Security and operational limits

- `OPENAI_API_KEY` and `OPENAI_MODEL` are read only by the server-side shared OpenAI helper.
- The default and hackathon model is `gpt-5.6`; no fallback model exists.
- The OpenAI timeout is 45 seconds for evidence evaluation.
- Provider bodies, prompts, authorization headers, environment values, and account details are not exposed.
- The endpoint uses a process-local limit of five requests per minute and client key.
- Process-local rate limiting resets on restart and does not coordinate multiple instances.
- Evaluation is formative and text-only. The app does not inspect files, repositories, live clusters, or executed commands.

## Supported demonstration cases

Kubernetes fixtures include a partially correct three-replica Deployment with rolling update but an incorrect readiness port and insufficient EndpointSlice proof. Its weighted score is 70, yielding `partial` and `ADD_REMEDIATION`. A successful evidence fixture demonstrates correct probe behavior and endpoint removal, yielding `CONTINUE`.
