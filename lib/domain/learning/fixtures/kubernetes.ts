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
  title: "Deploy a resilient workload with readiness checks",
  context: "A development team needs a three-replica web Deployment that rolls out safely and only receives traffic when ready.",
  instructions: [
    "Create a Deployment with three replicas and a rolling update strategy.",
    "Configure a readiness probe and expose the workload with a ClusterIP Service.",
    "Demonstrate that an unready Pod is removed from Service endpoints.",
  ],
  expectedEvidence: ["Deployment and Service YAML", "kubectl verification commands and output", "A short readiness-failure explanation"],
  rubric: [
    { id: "deployment-correctness", name: "Deployment correctness", description: "The Deployment uses three replicas and a valid rolling update strategy.", weight: 40 },
    { id: "readiness-check", name: "Readiness configuration", description: "The readiness probe targets the workload correctly.", weight: 35 },
    { id: "verification", name: "Failure verification", description: "The evidence demonstrates that an unready Pod is removed from traffic.", weight: 25 },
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
  score: 70,
  mastery: "partial",
  criteria: [
    { criterionId: "deployment-correctness", score: 90, feedback: "The Deployment uses three replicas and a valid rolling update strategy." },
    { criterionId: "readiness-check", score: 50, feedback: "The readiness probe references the wrong port and cannot verify the application endpoint." },
    { criterionId: "verification", score: 65, feedback: "The evidence checks Pod status but does not show Service endpoints during the readiness failure." },
  ],
  strengths: ["Correct three-replica Deployment", "Valid rolling update strategy"],
  gaps: ["Readiness probe configuration", "Verification that unready Pods leave Service endpoints"],
  feedback: "The workload structure is correct, but readiness configuration and observable traffic verification need focused practice.",
  decision: "ADD_REMEDIATION",
};

export const kubernetesPartialEvidence = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
  template:
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080

kubectl rollout status deployment/web
kubectl get pods

The rollout completed with three Pods. I checked Pod status, but did not inspect Service endpoints while the readiness probe was failing.`;

export const kubernetesSuccessfulEvidence = `The Deployment uses replicas: 3 and RollingUpdate with maxUnavailable: 1. The container serves port 80 and readinessProbe checks HTTP / on port 80.

kubectl apply -f deployment.yaml -f service.yaml
kubectl rollout status deployment/web
kubectl get pods -l app=web
kubectl get endpointslices -l kubernetes.io/service-name=web

I temporarily changed the readiness path to /not-ready. The affected Pod reported Ready=False and its address disappeared from the EndpointSlice. After restoring the probe path, Ready returned to True and the address reappeared.`;

export const kubernetesSuccessfulEvaluation: Evaluation = {
  score: 90,
  mastery: "mastered",
  criteria: [
    { criterionId: "deployment-correctness", score: 92, feedback: "The Deployment has three replicas and a safe rolling update strategy." },
    { criterionId: "readiness-check", score: 88, feedback: "The readiness probe targets the application endpoint correctly." },
    { criterionId: "verification", score: 90, feedback: "The EndpointSlice observation demonstrates removal and recovery." },
  ],
  strengths: ["Correct rollout configuration", "Observable readiness verification"],
  gaps: ["The evidence could include timestamps for easier replay"],
  feedback: "The submitted evidence demonstrates the requested behavior and supports continuing to the networking sprint.",
  decision: "CONTINUE",
};

const remediationSprint: Sprint = {
  id: "cka-sprint-2-remediation",
  order: 2,
  title: "Remediación — Readiness probes",
  objective: "Configure readiness probes correctly and verify their effect on Service endpoints.",
  competency: "Workload health checks",
  estimatedHours: 2,
  activities: [
    { id: "activity-remediation", title: "Readiness probe review", description: "Review probe ports, paths, timing, and failure thresholds.", type: "reading", estimatedMinutes: 30, expectedOutcome: "A correction checklist for readiness probes." },
    { id: "activity-remediation-review", title: "Endpoint removal lab", description: "Break and restore a probe while observing Pod readiness and EndpointSlices.", type: "lab", estimatedMinutes: 90, expectedOutcome: "A reproducible record of endpoint removal and recovery." },
  ],
  challenge: {
    id: "cka-challenge-remediation",
    title: "Correct and verify a readiness probe",
    context: "A Pod remains running but must not receive traffic until its application endpoint is ready.",
    instructions: ["Correct the readiness probe configuration.", "Force a readiness failure and verify EndpointSlice membership before restoring it."],
    expectedEvidence: ["Corrected YAML", "Pod readiness output", "EndpointSlice output before and after recovery"],
    rubric: [
      { id: "remediation-evidence", name: "Probe correction", description: "Uses the correct application path and port.", weight: 60 },
      { id: "remediation-verification", name: "Traffic verification", description: "Demonstrates endpoint removal and recovery.", weight: 40 },
    ],
  },
  status: "active",
};

export const kubernetesAdaptationResult: AdaptationResult = {
  decision: "ADD_REMEDIATION",
  reason: "The workload is mostly correct, but the readiness probe and traffic verification need focused practice before networking.",
  targetCompetency: "Workload health checks",
  gaps: kubernetesEvaluation.gaps,
  originalNextSprint: networkingSprint,
  adaptedNextSprint: remediationSprint,
  recommendedAction: "Complete the readiness remediation sprint, then continue to Services and cluster networking.",
};

export const kubernetesAdaptedLearningRoute: LearningRoute = {
  ...kubernetesLearningRoute,
  sprints: [
    { ...workloadSprint, status: "completed" },
    remediationSprint,
    { ...networkingSprint, order: 3, status: "locked" },
    { ...administrationSprint, order: 4, status: "locked" },
  ],
};

export const kubernetesBeforeAfter = {
  originalNextSprint: networkingSprint,
  detectedGap: kubernetesEvaluation.gaps[0],
  adaptedNextSprint: remediationSprint,
  updatedRoute: kubernetesAdaptedLearningRoute,
};

export const kubernetesDemoFixture = {
  goal: kubernetesLearningGoal,
  questions: kubernetesDiagnosticQuestions,
  answers: kubernetesDiagnosticAnswers,
  diagnostic: kubernetesDiagnosticResult,
  profile: kubernetesLearningProfile,
  route: kubernetesLearningRoute,
  firstChallenge: kubernetesFirstChallenge,
  partialEvidence: kubernetesPartialEvidence,
  successfulEvidence: kubernetesSuccessfulEvidence,
  evaluation: kubernetesEvaluation,
  successfulEvaluation: kubernetesSuccessfulEvaluation,
  adaptation: kubernetesAdaptationResult,
  beforeAfter: kubernetesBeforeAfter,
};
