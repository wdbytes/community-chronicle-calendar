import { createServerFn } from "@tanstack/react-start";
import { publicSubmissionSchema, pendingSubmission } from "./event-submission";

// A narrowly scoped anonymous intake, not a generic privileged event writer.
export const submitPublicEvent = createServerFn({ method: "POST" })
  .inputValidator((input) => publicSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const event = pendingSubmission(data);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: category, error: categoryError } = await supabaseAdmin
      .from("categories").select("id").eq("id", event.category_id).maybeSingle();
    if (categoryError || !category) throw new Error("Choose an available category.");
    const { error } = await supabaseAdmin.from("events").insert(event);
    if (error) throw new Error("Unable to submit your event. Please try again.");
    // Never return the row, contacts, or a public link to an unpublished event.
    return { ok: true };
  });