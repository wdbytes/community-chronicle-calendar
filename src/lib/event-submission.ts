import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).nullable();
const optionalUrl = z.string().trim().max(500).url("Enter a valid website URL.")
  .refine((url) => /^https?:\/\//i.test(url), "Use an http or https URL.").nullable();

export const publicSubmissionSchema = z.object({
  title: z.string().trim().min(1, "Event title is required.").max(200),
  category_id: z.string().uuid("Choose a category."),
  starts_at: z.string().datetime({ offset: true }),
  ends_at: z.string().datetime({ offset: true }).nullable(),
  all_day: z.boolean(),
  location_name: z.string().trim().min(1, "Location is required.").max(200),
  organizer: z.string().trim().min(1, "Organizer is required.").max(200),
  description: z.string().trim().min(1, "Description is required.").max(5000),
  website_url: optionalUrl,
  registration_url: optionalUrl,
  submitted_by_name: z.string().trim().min(1, "Your name is required.").max(100),
  submitted_by_email: z.string().trim().email("Enter a valid email address.").max(255),
  submitted_by_organization: optionalText(200),
  company_website: z.string().max(200),
}).strict().refine((event) => !event.ends_at || Date.parse(event.ends_at) >= Date.parse(event.starts_at), {
  message: "End must be after the start.", path: ["ends_at"],
});

export type PublicSubmission = z.infer<typeof publicSubmissionSchema>;

export function pendingSubmission(input: PublicSubmission) {
  const { company_website, ...event } = publicSubmissionSchema.parse(input);
  if (company_website.trim()) throw new Error("Unable to submit this event.");
  return { ...event, status: "pending" as const };
}