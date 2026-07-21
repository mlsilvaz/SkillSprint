import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { GET } from "../app/api/health/route";

const originalApiKey = process.env.OPENAI_API_KEY;
const originalModel = process.env.OPENAI_MODEL;

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalApiKey;
  if (originalModel === undefined) delete process.env.OPENAI_MODEL;
  else process.env.OPENAI_MODEL = originalModel;
});

describe("GET /api/health", { concurrency: false }, () => {
  test("returns a safe healthy response when server configuration exists", async () => {
    process.env.OPENAI_API_KEY = "health-test-secret";
    process.env.OPENAI_MODEL = "gpt-5.6";
    const response = await GET();
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: "ok", service: "skillsprint", modelConfigured: true });
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(JSON.stringify(body).includes("health-test-secret"), false);
    assert.equal(JSON.stringify(body).includes("gpt-5.6"), false);
  });

  test("reports only a boolean when configuration is incomplete", async () => {
    delete process.env.OPENAI_API_KEY;
    process.env.OPENAI_MODEL = "gpt-5.6";
    const body = await (await GET()).json();
    assert.deepEqual(body, { status: "ok", service: "skillsprint", modelConfigured: false });
  });
});
