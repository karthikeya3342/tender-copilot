import { describe, it, expect, vi, beforeEach } from "vitest";
import { domainsMatch } from "@tender-copilot/shared";

// Set required env vars before importing backend modules
process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_ANON_KEY = "test-anon-key";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
process.env.GOOGLE_AI_API_KEY = "";

const { TenderService } = await import("../tender.service.js");
const { ProfileService } = await import("../profile.service.js");
const { BookmarkService } = await import("../bookmark.service.js");
const { AiService } = await import("../ai.service.js");

describe("domainsMatch (shared)", () => {
  it("matches semantically related domains", () => {
    expect(domainsMatch("IT & Software", "Information Technology")).toBe(true);
    expect(domainsMatch("Civil Engineering", "Roads")).toBe(true);
    expect(domainsMatch("Healthcare", "IT & Software")).toBe(false);
  });
});

describe("TenderService", () => {
  it("returns paginated tenders", async () => {
    const mockRepo = {
      listActiveTenders: vi.fn().mockResolvedValue({
        rows: [{ id: "t1", title: "Test Tender" }],
        total: 1,
      }),
      createTender: vi.fn(),
      getAdminCounts: vi.fn(),
      listRecentTendersAdmin: vi.fn(),
    };
    const service = new TenderService(mockRepo as never);
    const result = await service.listActiveTenders({} as never, { page: 1, limit: 10 });

    expect(result.data).toHaveLength(1);
    expect(result.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });

  it("parses comma-separated requirements when publishing a tender", async () => {
    const mockRepo = {
      listActiveTenders: vi.fn(),
      createTender: vi.fn().mockImplementation(async (_sb, payload) => ({ id: "new-1", ...payload })),
      getAdminCounts: vi.fn(),
      listRecentTendersAdmin: vi.fn(),
    };
    const service = new TenderService(mockRepo as never);
    const created = await service.publishTender({
      title: "Road Project",
      issuer: "PWD",
      domain: "Civil Engineering",
      estimated_value_lakhs: 100,
      emd_lakhs: 2,
      deadline: "2026-12-31",
      min_turnover_lakhs: 50,
      min_years: 3,
      certifications: "ISO 9001, MSME Udyam",
      mandatory_docs: "PAN Card, GST Registration",
      startup_exemption: false,
      summary: "Summary text",
      nit_number: "NIT-01",
    });

    expect(created.requirements_json.certifications).toEqual(["ISO 9001", "MSME Udyam"]);
    expect(created.requirements_json.mandatory_docs).toEqual(["PAN Card", "GST Registration"]);
  });
});

describe("ProfileService", () => {
  it("updates role to msme after onboarding upsert", async () => {
    const mockRepo = {
      getMsmeProfileByUserId: vi.fn(),
      upsertMsmeOnboarding: vi.fn().mockResolvedValue({ id: "p1", company_name: "Acme" }),
      updateProfileRole: vi.fn(),
      updateUserRole: vi.fn().mockResolvedValue(undefined),
      updateMsmeProfile: vi.fn(),
      getBidProfile: vi.fn(),
      saveBidProfile: vi.fn(),
    };
    const service = new ProfileService(mockRepo as never);
    const profile = await service.completeOnboarding({} as never, "u1", {
      company_name: "Acme",
      domain_category: "IT & Software",
      turnover_lakhs: 50,
      years_in_business: 2,
      certifications: ["ISO 9001"],
    });

    expect(profile.company_name).toBe("Acme");
    expect(mockRepo.updateUserRole).toHaveBeenCalledWith(expect.anything(), "u1", "msme");
  });
});

describe("BookmarkService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates add and remove to repository", async () => {
    const mockRepo = {
      listBookmarkIdsByUser: vi.fn().mockResolvedValue(["t1"]),
      addBookmark: vi.fn().mockResolvedValue(undefined),
      removeBookmark: vi.fn().mockResolvedValue(undefined),
    };
    const service = new BookmarkService(mockRepo as never);
    expect(await service.listBookmarkIds({} as never, "u1")).toEqual(["t1"]);
    await service.addBookmark({} as never, "u1", "t1");
    await service.removeBookmark({} as never, "u1", "t1");
    expect(mockRepo.addBookmark).toHaveBeenCalledWith(expect.anything(), "u1", "t1");
    expect(mockRepo.removeBookmark).toHaveBeenCalledWith(expect.anything(), "u1", "t1");
  });
});

describe("AiService", () => {
  it("returns deterministic fallback summary when GOOGLE_AI_API_KEY is unset", async () => {
    const service = new AiService();
    const result = await service.generateDetailedSummary(
      {
        id: "t1",
        title: "IoT Tender",
        domain: "IT & Software",
        estimated_value_lakhs: 100,
        startup_exemption: true,
        deadline: "2026-10-01",
        issuer: "Gov Dept",
        summary: "Supply IoT devices",
        requirements_json: {
          mandatory_docs: ["PAN"],
          min_turnover_lakhs: 50,
          min_years: 2,
          certifications: [],
          emd_lakhs: 2,
        },
      },
      {
        company_name: "Test Co",
        domain_category: "IT & Software",
        turnover_lakhs: 80,
        years_in_business: 3,
        certifications: [],
      },
      "en"
    );

    expect(result.overview).toBe("Supply IoT devices");
    expect(result.eligibility_assessment).toContain("Meets turnover requirement");
  });
});
