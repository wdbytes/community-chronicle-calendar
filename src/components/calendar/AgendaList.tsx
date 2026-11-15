import type { CalendarEvent } from "@/lib/calendar-types";
import { eventColor } from "@/lib/calendar-types";
import { formatDayLong, formatTimeRange, type DayKey } from "@/lib/calendar-dates";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

export function AgendaList({
  days, today, selectedDay, onSelect,
}: { days: [DayKey, CalendarEvent[]][]; today: DayKey; selectedDay: DayKey | null; onSelect: (e: CalendarEvent) => void }) {
  const selectedSection = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selectedDay) selectedSection.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [selectedDay]);
  if (days.length === 0) {
    return <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground">No events scheduled this month.</div>;
  }
  return (
    <div className="space-y-6">
      {days.map(([k, events]) => (
        <section key={k} ref={k === selectedDay ? selectedSection : undefined} className="scroll-mt-4" data-selected-day={k === selectedDay || undefined}>
          <h3 className={cn("mb-2 font-display text-lg", k === today ? "text-primary" : "text-foreground")}>
            {formatDayLong(k)}{k === today && <span className="ml-2 font-sans text-xs font-semibold uppercase tracking-wide">Today</span>}
            {k === selectedDay && <span className="ml-2 font-sans text-xs font-semibold uppercase tracking-wide text-primary">Selected date</span>}
          </h3>
          {events.length === 0 && <p className="py-4 text-sm text-muted-foreground">No visible events on this date.</p>}
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {events.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => onSelect(e)}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-4 p-4 text-left transition hover:bg-muted/50 sm:grid-cols-[9rem_auto_minmax(0,1fr)]">
                  <span className="hidden text-sm text-muted-foreground sm:block">{formatTimeRange(e.starts_at, e.ends_at, e.all_day)}</span>
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: eventColor(e) }} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-sm text-muted-foreground sm:hidden">{formatTimeRange(e.starts_at, e.ends_at, e.all_day)}</span>
                    <span className="block font-medium text-foreground">{e.title}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                      {e.location_name && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{e.location_name}</span>}
                      {e.category && <span>{e.category.name}</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
