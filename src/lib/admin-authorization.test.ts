import { describe, expect, it } from "vitest";
import { isVerifiedAdmin } from "./admin-authorization";

describe("Administrator authorization", () => {
  it("allows a verified admin role", () => {
    expect(isVerifiedAdmin(true, null)).toBe(true);
  });
  it("rejects an ordinary authenticated user", () => {
    expect(isVerifiedAdmin(false, null)).toBe(false);
  });
  it("rejects a missing role", () => {
    expect(isVerifiedAdmin(null, null)).toBe(false);
  });
  it("fails closed when verification fails", () => {
    expect(isVerifiedAdmin(true, new Error("unavailable"))).toBe(false);
  });
  it("does not trust a role name supplied instead of verification", () => {
    expect(isVerifiedAdmin("admin", null)).toBe(false);
  });
});