export const DECLARED_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type DeclaredLevel = (typeof DECLARED_LEVELS)[number];

export const LEARNING_PREFERENCES = ["practice_first", "theory_first", "balanced"] as const;
export type LearningPreference = (typeof LEARNING_PREFERENCES)[number];

export const ESTIMATED_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type EstimatedLevel = (typeof ESTIMATED_LEVELS)[number];

export const DIAGNOSTIC_QUESTION_TYPES = ["conceptual", "scenario", "self_assessment"] as const;
export type DiagnosticQuestionType = (typeof DIAGNOSTIC_QUESTION_TYPES)[number];

export const ACTIVITY_TYPES = ["reading", "practice", "lab", "code", "case_study", "explanation", "mini_project"] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const SPRINT_STATUSES = ["locked", "active", "completed", "remediation"] as const;
export type SprintStatus = (typeof SPRINT_STATUSES)[number];

export const MASTERY_LEVELS = ["not_mastered", "partial", "mastered"] as const;
export type MasteryLevel = (typeof MASTERY_LEVELS)[number];

export const ADAPTATION_DECISIONS = ["CONTINUE", "ADD_REMEDIATION", "REPEAT_CHALLENGE", "INCREASE_DIFFICULTY", "REDUCE_DIFFICULTY"] as const;
export type AdaptationDecision = (typeof ADAPTATION_DECISIONS)[number];

export type LearningGoal = {
  skill: string;
  professionalGoal: string;
  declaredLevel: DeclaredLevel;
  weeklyHours: number;
  durationWeeks: number;
  learningPreference: LearningPreference;
};

export type DiagnosticQuestion = {
  id: string;
  type: DiagnosticQuestionType;
  question: string;
  expectedCompetency?: string;
};

export type DiagnosticAnswer = {
  questionId: string;
  answer: string;
};

export type DiagnosticResult = {
  estimatedLevel: EstimatedLevel;
  strengths: string[];
  gaps: string[];
  priorityCompetencies: string[];
  summary: string;
};

export type LearningProfile = {
  goal: LearningGoal;
  diagnostic: DiagnosticResult;
};

export type LearningActivity = {
  id: string;
  title: string;
  description: string;
  type: ActivityType;
  estimatedMinutes: number;
  expectedOutcome: string;
};

export type EvaluationCriterion = {
  id: string;
  name: string;
  description: string;
  weight: number;
};

export type PracticalChallenge = {
  id: string;
  title: string;
  context: string;
  instructions: string[];
  expectedEvidence: string[];
  rubric: EvaluationCriterion[];
};

export type Sprint = {
  id: string;
  order: number;
  title: string;
  objective: string;
  competency: string;
  estimatedHours: number;
  activities: LearningActivity[];
  challenge: PracticalChallenge;
  status: SprintStatus;
};

export type LearningRoute = {
  id: string;
  title: string;
  summary: string;
  skill: string;
  finalOutcome: string;
  estimatedWeeks: number;
  competencies: string[];
  sprints: Sprint[];
  createdAt: string;
};

export type CriterionEvaluation = {
  criterionId: string;
  score: number;
  feedback: string;
};

export type Evaluation = {
  score: number;
  mastery: MasteryLevel;
  criteria: CriterionEvaluation[];
  strengths: string[];
  gaps: string[];
  feedback: string;
  decision: AdaptationDecision;
};

export type AdaptationResult = {
  decision: AdaptationDecision;
  reason: string;
  targetCompetency: string;
  gaps: string[];
  originalNextSprint?: Sprint;
  adaptedNextSprint?: Sprint;
  recommendedAction: string;
  routeCompleted?: boolean;
};
