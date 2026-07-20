import type {
  AdaptationResult,
  DiagnosticAnswer,
  DiagnosticQuestion,
  DiagnosticResult,
  Evaluation,
  LearningGoal,
  LearningProfile,
  LearningRoute,
  PracticalChallenge,
  Sprint,
} from "../entities";

export const kubernetesLearningGoal: LearningGoal = {
  skill: "Kubernetes",
  professionalGoal: "Prepare for the CKA exam",
  declaredLevel: "beginner",
  weeklyHours: 6,
  durationWeeks: 6,
  learningPreference: "practice_first",
};

export const kubernetesDiagnosticQuestions: DiagnosticQuestion[] = [
  { id: "cka-q1", type: "conceptual", question: "What is the role of the Kubernetes control plane?", expectedCompetency: "Cluster architecture" },
  { id: "cka-q2", type: "scenario", question: "A Pod remains Pending. What would you inspect first and why?", expectedCompetency: "Workload troubleshooting" },
  { id: "cka-q3", type: "self_assessment", question: "How confident are you using kubectl to inspect resources?", expectedCompetency: "kubectl fluency" },
];

export const kubernetesDiagnosticAnswers: DiagnosticAnswer[] = [
  { questionId: "cka-q1", answer: "It manages the desired state, scheduling, and cluster APIs." },
  { questionId: "cka-q2", answer: "I would inspect the Pod events, but I need more practice interpreting scheduler errors." },
  { questionId: "cka-q3", answer: "I can list Pods and view logs, but rarely use JSONPath or advanced output." },
];

export const kubernetesDiagnosticResult: DiagnosticResult = {
  estimatedLevel: "beginner",
  strengths: ["Understands the purpose of the control plane", "Can perform basic kubectl inspection"],
  gaps: ["Scheduler troubleshooting", "Kubernetes networking", "Efficient kubectl usage"],
  priorityCompetencies: ["Workload operations", "Troubleshooting", "Cluster networking"],
  summary: "The learner has foundational knowledge and needs repeated hands-on cluster practice before attempting exam-style scenarios.",
};

export const kubernetesLearningProfile: LearningProfile = {
  goal: kubernetesLearningGoal,
  diagnostic: kubernetesDiagnosticResult,
};

export const kubernetesFirstChallenge: PracticalChallenge = {
  id: "cka-challenge-workloads",
  title: "Deploy and troubleshoot a workload",
  context: "A development team needs a resilient web workload running in a dedicated namespace.",
  instructions: [
    "Create the namespace and a Deployment with three replicas.",
    "Expose the Deployment with a ClusterIP Service.",
    "Introduce and diagnose one invalid image configuration, then restore the workload.",
  ],
  expectedEvidence: ["Resource manifests", "kubectl commands used", "A short troubleshooting explanation"],
  rubric: [
    { id: "criterion-correctness", name: "Resource correctness", description: "Resources satisfy the requested state and recover successfully.", weight: 50 },
    { id: "criterion-diagnosis", name: "Diagnosis", description: "The evidence identifies the failure from observable cluster data.", weight: 30 },
    { id: "criterion-explanation", name: "Explanation", description: "The learner explains the remediation clearly and concisely.", weight: 20 },
  ],
};

const workloadSprint: Sprint = {
  id: "cka-sprint-1",
  order: 1,
  title: "Core workloads and kubectl",
  objective: "Operate common Kubernetes workloads and diagnose basic failures.",
  competency: "Workload operations",
  estimatedHours: 6,
  activities: [
    { id: "activity-kubectl", title: "kubectl drills", description: "Create, inspect, update, and delete namespaced resources in a local cluster.", type: "lab", estimatedMinutes: 120, expectedOutcome: "A command journal covering the core kubectl workflow." },
    { id: "activity-deployments", title: "Deployment practice", description: "Practice rollouts, scaling, labels, selectors, and rollback behavior.", type: "practice", estimatedMinutes: 150, expectedOutcome: "A working Deployment and documented rollout exercise." },
  ],
  challenge: kubernetesFirstChallenge,
  status: "active",
};

const networkingSprint: Sprint = {
  id: "cka-sprint-2",
  order: 2,
  title: "Services and cluster networking",
  objective: "Connect workloads and troubleshoot service discovery.",
  competency: "Kubernetes networking",
  estimatedHours: 6,
  activities: [
    { id: "activity-services", title: "Service discovery lab", description: "Connect two workloads with Services and verify DNS resolution.", type: "lab", estimatedMinutes: 180, expectedOutcome: "A reproducible service-to-service connectivity demonstration." },
    { id: "activity-network-debug", title: "Networking troubleshooting drills", description: "Diagnose selector, endpoint, DNS, and port mismatches in short scenarios.", type: "practice", estimatedMinutes: 90, expectedOutcome: "A checklist for isolating common Service connectivity failures." },
  ],
  challenge: {
    id: "cka-challenge-networking",
    title: "Repair broken service connectivity",
    context: "A frontend cannot reach its backend through the expected Service name.",
    instructions: ["Inspect endpoints, selectors, DNS, and target ports.", "Correct the configuration and demonstrate connectivity."],
    expectedEvidence: ["Corrected manifests", "Diagnostic commands", "Connectivity output"],
    rubric: [
      { id: "network-diagnosis", name: "Diagnosis", description: "Finds the root cause using cluster evidence.", weight: 50 },
      { id: "network-fix", name: "Remediation", description: "Applies a correct and minimal fix.", weight: 50 },
    ],
  },
  status: "locked",
};

const administrationSprint: Sprint = {
  id: "cka-sprint-3",
  order: 3,
  title: "Administration under exam constraints",
  objective: "Combine operations, troubleshooting, and time management in exam-style tasks.",
  competency: "Cluster administration",
  estimatedHours: 6,
  activities: [
    { id: "activity-exam", title: "Timed scenario set", description: "Complete a bounded set of CKA-style cluster tasks.", type: "practice", estimatedMinutes: 240, expectedOutcome: "A scored run with a prioritized remediation list." },
    { id: "activity-review", title: "Exam run review", description: "Review missed tasks and create faster command patterns for repeated operations.", type: "explanation", estimatedMinutes: 90, expectedOutcome: "A concise correction log and exam-time checklist." },
  ],
  challenge: {
    id: "cka-challenge-exam",
    title: "Timed CKA simulation",
    context: "Complete a small set of administration tasks within a strict time box.",
    instructions: ["Complete the provided workload, networking, and troubleshooting tasks.", "Record commands and final verification."],
    expectedEvidence: ["Cluster state", "Command history", "Verification checklist"],
    rubric: [
      { id: "exam-accuracy", name: "Accuracy", description: "Produces the required cluster state.", weight: 70 },
      { id: "exam-efficiency", name: "Efficiency", description: "Completes tasks within the time box.", weight: 30 },
    ],
  },
  status: "locked",
};

export const kubernetesLearningRoute: LearningRoute = {
  id: "cka-route-demo",
  title: "CKA readiness route",
  summary: "A practice-first route that builds operational fluency before timed exam scenarios.",
  skill: "Kubernetes",
  finalOutcome: "Complete representative CKA tasks independently and explain the verification steps.",
  estimatedWeeks: 6,
  competencies: ["Workload operations", "Kubernetes networking", "Cluster administration"],
  sprints: [workloadSprint, networkingSprint, administrationSprint],
  createdAt: "2026-07-19T12:00:00.000Z",
};

export const kubernetesEvaluation: Evaluation = {
  score: 58,
  mastery: "partial",
  criteria: [
    { criterionId: "criterion-correctness", score: 75, feedback: "The final resources run correctly." },
    { criterionId: "criterion-diagnosis", score: 35, feedback: "The diagnosis missed the most relevant Pod events." },
    { criterionId: "criterion-explanation", score: 55, feedback: "The explanation is accurate but omits verification details." },
  ],
  strengths: ["Creates core workload resources", "Recovers the Deployment"],
  gaps: ["Evidence-driven troubleshooting", "Verification after remediation"],
  feedback: "Repeat a shorter troubleshooting loop before advancing to networking scenarios.",
  decision: "ADD_REMEDIATION",
};

const remediationSprint: Sprint = {
  id: "cka-sprint-2-remediation",
  order: 2,
  title: "Troubleshooting remediation",
  objective: "Use events, status, and logs to diagnose workload failures systematically.",
  competency: "Workload troubleshooting",
  estimatedHours: 2,
  activities: [
    { id: "activity-remediation", title: "Failure triage drills", description: "Diagnose three intentionally broken Pods using an evidence checklist.", type: "lab", estimatedMinutes: 90, expectedOutcome: "Three concise diagnosis and verification records." },
    { id: "activity-remediation-review", title: "Triage explanation", description: "Explain the evidence order used to isolate each failure.", type: "explanation", estimatedMinutes: 30, expectedOutcome: "A repeatable troubleshooting sequence." },
  ],
  challenge: {
    id: "cka-challenge-remediation",
    title: "Diagnose two failing Pods",
    context: "Two workloads fail for different reasons and must be restored without replacing their requirements.",
    instructions: ["Diagnose each failure from cluster evidence.", "Apply the smallest correction and verify readiness."],
    expectedEvidence: ["Diagnosis for each Pod", "Correction commands", "Readiness verification"],
    rubric: [
      { id: "remediation-evidence", name: "Evidence use", description: "Uses relevant events, status, and logs.", weight: 60 },
      { id: "remediation-verification", name: "Verification", description: "Demonstrates that both workloads are healthy.", weight: 40 },
    ],
  },
  status: "remediation",
};

export const kubernetesAdaptationResult: AdaptationResult = {
  decision: "ADD_REMEDIATION",
  reason: "The learner completed the workload but did not demonstrate a repeatable evidence-driven troubleshooting process.",
  targetCompetency: "Workload troubleshooting",
  originalNextSprint: networkingSprint,
  adaptedNextSprint: remediationSprint,
};

export const kubernetesDemoFixture = {
  goal: kubernetesLearningGoal,
  questions: kubernetesDiagnosticQuestions,
  answers: kubernetesDiagnosticAnswers,
  diagnostic: kubernetesDiagnosticResult,
  profile: kubernetesLearningProfile,
  route: kubernetesLearningRoute,
  firstChallenge: kubernetesFirstChallenge,
  evaluation: kubernetesEvaluation,
  adaptation: kubernetesAdaptationResult,
};
