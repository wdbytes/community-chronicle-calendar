import { describe, expect, it } from "vitest";
import { pendingSubmission, publicSubmissionSchema } from "./event-submission";

const input = {
  title: "Community workshop", category_id: "00000000-0000-4000-8000-000000000001",
  starts_at: "2026-11-20T15:00:00Z", ends_at: null, all_day: false,
  location_name: "Library", organizer: "Library team", description: "A community workshop.",
  website_url: null, registration_url: null, submitted_by_name: "Test Resident",
  submitted_by_email: "resident@example.com", submitted_by_organization: null, promotion_interest: false, company_website: "",
};

describe("public event intake", () => {
  it("always stores pending events", () => expect(pendingSubmission(input).status).toBe("pending"));
  it("rejects caller-controlled statuses", () => expect(publicSubmissionSchema.safeParse({ ...input, status: "published" }).success).toBe(false));
  it("rejects a populated honeypot", () => expect(() => pendingSubmission({ ...input, company_website: "bot" })).toThrow());
  it("requires a submitter name", () => expect(publicSubmissionSchema.safeParse({ ...input, submitted_by_name: " " }).success).toBe(false));
  it("requires a valid submitter email", () => expect(publicSubmissionSchema.safeParse({ ...input, submitted_by_email: "invalid" }).success).toBe(false));
  it("rejects end dates before the start", () => expect(publicSubmissionSchema.safeParse({ ...input, ends_at: "2026-11-19T15:00:00Z" }).success).toBe(false));
  it("rejects unsafe URL protocols", () => expect(publicSubmissionSchema.safeParse({ ...input, website_url: "javascript:alert(1)" }).success).toBe(false));
  it("retains separate submitter details", () => expect(pendingSubmission({ ...input, submitted_by_organization: "Neighbors" })).toMatchObject({ submitted_by_name: "Test Resident", submitted_by_email: "resident@example.com", submitted_by_organization: "Neighbors" }));
});