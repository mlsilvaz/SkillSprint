import type {
  AdaptationResult,
  DiagnosticAnswer,
  DiagnosticQuestion,
  Evaluation,
  LearningGoal,
  LearningProfile,
  LearningRoute,
  PracticalChallenge,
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
  evidence: string;
  challenge: PracticalChallenge;
};

export type EvaluateEvidenceResponse = {
  evaluation: Evaluation;
  adaptation: AdaptationResult;
};
