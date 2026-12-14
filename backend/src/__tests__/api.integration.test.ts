import { describe, it, expect } from "vitest";
import request from "supertest";

process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_ANON_KEY = "test-anon-key";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
process.env.GOOGLE_AI_API_KEY = "";

const { default: app } = await import("../app.js");

describe("API integration", () => {
  it("GET /health returns 200 ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.headers["x-request-id"]).toBeTruthy();
  });

  it("GET /api/v1/health returns 200 ok", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("GET /api/v1/tenders without auth returns 401 standard error shape", async () => {
    const res = await request(app).get("/api/v1/tenders");
    expect(res.status).toBe(401);
    expect(res.body.error).toMatchObject({
      code: "UNAUTHORIZED",
    });
    expect(typeof res.body.error.requestId).toBe("string");
  });

  it("GET /api/v1/admin/dashboard without auth returns 401", async () => {
    const res = await request(app).get("/api/v1/admin/dashboard");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("POST /api/v1/ai/analyze-pdf without auth returns 401", async () => {
    const res = await request(app)
      .post("/api/v1/ai/analyze-pdf")
      .send({ fileBase64: "abc", mimeType: "application/pdf" });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("GET /api/v1/tts with missing text query param returns 400 VALIDATION_ERROR", async () => {
    const res = await request(app).get("/api/v1/tts");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("GET /api/v1/unknown returns 404 NOT_FOUND", async () => {
    const res = await request(app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });
});
