import { createEvaluateEvidenceHandler } from "@/lib/server/learning/evaluate-evidence-handler";

export const runtime = "nodejs";
export const maxDuration = 60;
export const POST = createEvaluateEvidenceHandler();
