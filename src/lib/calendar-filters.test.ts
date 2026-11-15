import { describe, expect, it } from "vitest";
import { filterEvents } from "./calendar-filters";
import type { CalendarEvent } from "./calendar-types";

const event = (id: string, categoryId: string): CalendarEvent => ({
  id, title: id, description: null, starts_at: "2026-11-15T17:00:00Z",
  ends_at: null, all_day: false, location_name: null, address: null,
  organizer: null, website_url: null, registration_url: null,
  category: { id: categoryId, name: categoryId, slug: categoryId, description: null, color: "" },
});
const events = [event("concert", "arts"), event("lesson", "education"), event("meeting", "government")];

describe("category visibility shared by Month and Agenda", () => {
  it("hides a disabled category", () => {
    expect(filterEvents(events, new Set(["arts"])).map((e) => e.id)).toEqual(["lesson", "meeting"]);
  });
  it("supports disabling multiple categories independently", () => {
    expect(filterEvents(events, new Set(["arts", "government"])).map((e) => e.id)).toEqual(["lesson"]);
  });
  it("restores a category when enabled again", () => {
    const disabled = new Set(["arts", "education"]);
    disabled.delete("arts");
    expect(filterEvents(events, disabled).map((e) => e.id)).toEqual(["concert", "meeting"]);
  });
  it("Select All shows every event", () => {
    expect(filterEvents(events, new Set()).map((e) => e.id)).toEqual(["concert", "lesson", "meeting"]);
  });
  it("Clear All hides every categorized event", () => {
    expect(filterEvents(events, new Set(["arts", "education", "government"]))).toEqual([]);
    expect(events).toHaveLength(3);
  });
});