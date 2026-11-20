import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { flexibleUrl } from "./url-normalize";
import { requireAdmin } from "./admin.functions";
import type { AdminEvent } from "./calendar-types";

const EVENT_SELECT =
  "id, title, description, starts_at, ends_at, all_day, location_name, address, organizer, website_url, registration_url, status, category_id, category:categories(id, name, slug, description, color)";

const eventInput = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  starts_at: z.string().datetime({ offset: true }),
  ends_at: z.string().datetime({ offset: true }).nullable(),
  all_day: z.boolean(),
  description: z.string().trim().max(5000).nullable(),
  location_name: z.string().trim().max(200).nullable(),
  address: z.string().trim().max(300).nullable(),
  organizer: z.string().trim().max(200).nullable(),
  website_url: flexibleUrl,
  registration_url: flexibleUrl,
  category_id: z.string().uuid().nullable(),
  status: z.enum(["published", "pending", "rejected"]),
});

export type AdminEventInput = z.infer<typeof eventInput>;

export const listAdminEvents = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }): Promise<AdminEvent[]> => {
    // Contact columns are denied to API users. Verified admins read them here only.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("events")
      .select(`${EVENT_SELECT}, submitted_by_name, submitted_by_email, submitted_by_organization, promotion_interest`)
      .order("starts_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as AdminEvent[];
  });

export const createAdminEvent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => eventInput.parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("events")
      .insert(data)
      .select(EVENT_SELECT)
      .single();
    if (error) throw new Error(error.message);
    return row as unknown as AdminEvent;
  });

export const updateAdminEvent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ id: z.string().uuid(), event: eventInput }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("events")
      .update(data.event)
      .eq("id", data.id)
      .select(EVENT_SELECT)
      .single();
    if (error) throw new Error(error.message);
    return row as unknown as AdminEvent;
  });

export const deleteAdminEvent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("events").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const moderateAdminEvent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input) => z.object({ id: z.string().uuid(), status: z.enum(["published", "rejected"]) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("events")
      .update({ status: data.status }).eq("id", data.id).eq("status", "pending")
      .select("id, status").maybeSingle();
    if (error || !row) throw new Error("This event could not be reviewed. Refresh and try again.");
    return row;
  });
