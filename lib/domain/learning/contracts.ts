import type {
  AdaptationResult,
  DiagnosticAnswer,
  DiagnosticQuestion,
  Evaluation,
  LearningGoal,
  LearningProfile,
  LearningRoute,
  Sprint,
} from "./entities";

export type GenerateDiagnosticRequest = {
  goal: LearningGoal;
};

export type GenerateDiagnosticResponse = {
  questions: DiagnosticQuestion[];
};

export type GenerateLearningRouteRequest = {
  goal: LearningGoal;
  answers: DiagnosticAnswer[];
};

export type GenerateLearningRouteResponse = {
  profile: LearningProfile;
  route: LearningRoute;
};

export type EvaluateEvidenceRequest = {
  routeId: string;
  sprintId: string;
  skill: string;
  professionalGoal: string;
  sprint: Sprint;
  evidence: string;
};

export type EvaluateEvidenceResponse = {
  evaluation: Evaluation;
  adaptation: AdaptationResult;
};
