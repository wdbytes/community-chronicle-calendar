import type { CalendarEvent } from "@/lib/calendar-types";
import { eventColor } from "@/lib/calendar-types";
import { formatTimeRange } from "@/lib/calendar-dates";

export function EventChip({ event, onSelect }: { event: CalendarEvent; onSelect: (e: CalendarEvent) => void }) {
  const color = eventColor(event);
  if (event.all_day) {
    return (
      <button
        type="button"
        onClick={() => onSelect(event)}
        className="block w-full truncate rounded-md px-2 py-0.5 text-left text-xs font-medium text-foreground transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring"
        style={{ backgroundColor: `color-mix(in oklab, ${color} 22%, var(--card))`, boxShadow: `inset 3px 0 0 ${color}` }}
      >
        {event.title}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className="group block w-full rounded-md px-1.5 py-1 text-left transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
        {formatTimeRange(event.starts_at, event.ends_at, false)}
      </span>
      <span className="line-clamp-2 text-[13px] leading-snug font-medium text-foreground">{event.title}</span>
    </button>
  );
}
