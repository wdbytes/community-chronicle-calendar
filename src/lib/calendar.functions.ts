import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import type { CalendarEvent, Category } from "./calendar-types";

function publicClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const listCategories = createServerFn({ method: "GET" }).handler(async (): Promise<Category[]> => {
  const { data, error } = await publicClient()
    .from("categories")
    .select("id, name, slug, description, color")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listEvents = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ from: z.string(), to: z.string() }).parse(d))
  .handler(async ({ data }): Promise<CalendarEvent[]> => {
    // RLS limits anon reads to published events; filter explicitly too.
    const { data: rows, error } = await publicClient()
      .from("events")
      .select(
        "id, title, description, starts_at, ends_at, all_day, location_name, address, organizer, website_url, registration_url, category:categories(id, name, slug, description, color)",
      )
      .eq("status", "published")
      .lt("starts_at", data.to)
      .or(`ends_at.gte.${data.from},and(ends_at.is.null,starts_at.gte.${data.from})`)
      .order("starts_at");
    if (error) throw new Error(error.message);
    return (rows ?? []) as CalendarEvent[];
  });
