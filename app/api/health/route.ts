export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 5;

export async function GET() {
  const modelConfigured = Boolean(
    process.env.OPENAI_API_KEY?.trim() && process.env.OPENAI_MODEL?.trim(),
  );
  return Response.json(
    { status: "ok", service: "skillsprint", modelConfigured },
    { headers: { "Cache-Control": "no-store" } },
  );
}
