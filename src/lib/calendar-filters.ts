import type { CalendarEvent } from "./calendar-types";

export function filterEvents(events: CalendarEvent[], disabledCategories: ReadonlySet<string>) {
  return events.filter((event) => !event.category || !disabledCategories.has(event.category.id));
}