import { z } from "zod";

/** Trims a URL and adds https:// when the protocol is omitted (example.com, www.example.com). */
export function normalizeUrl(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const v = value.trim();
  if (!v) return null;
  return /^[a-z][a-z\d+.-]*:\/\//i.test(v) ? v : `https://${v.replace(/^\/+/, "")}`;
}

export const flexibleUrl = z.preprocess(
  normalizeUrl,
  z.string().max(500).url("Enter a valid website URL.")
    .refine((url) => /^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url), "Enter a valid website URL.").nullable(),
);
