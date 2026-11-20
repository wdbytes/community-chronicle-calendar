export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  location_name: string | null;
  address: string | null;
  organizer: string | null;
  website_url: string | null;
  registration_url: string | null;
  category: Category | null;
};

export const FALLBACK_COLOR = "#64748b";
export const eventColor = (e: CalendarEvent) => e.category?.color ?? FALLBACK_COLOR;

export type EventStatus = "draft" | "pending" | "published" | "rejected" | "archived";

export type AdminEvent = CalendarEvent & {
  status: EventStatus;
  category_id: string | null;
  submitted_by_name?: string | null;
  submitted_by_email?: string | null;
  submitted_by_organization?: string | null;
  promotion_interest?: boolean;
};
