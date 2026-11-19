import { describe, expect, it } from "vitest";
import { flexibleUrl, normalizeUrl } from "./url-normalize";

describe("normalizeUrl", () => {
  it("adds https to bare domains", () => expect(normalizeUrl("example.com")).toBe("https://example.com"));
  it("adds https to www domains", () => expect(normalizeUrl(" www.example.com/x ")).toBe("https://www.example.com/x"));
  it("keeps existing protocol", () => expect(normalizeUrl("http://a.org")).toBe("http://a.org"));
  it("blank becomes null", () => expect(normalizeUrl("  ")).toBeNull());
  it("rejects non-urls", () => expect(flexibleUrl.safeParse("not a url").success).toBe(false));
  it("rejects other protocols", () => expect(flexibleUrl.safeParse("ftp://a.org").success).toBe(false));
});
