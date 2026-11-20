import { useState } from "react";
import type { CalendarEvent } from "@/lib/calendar-types";
import { eventColor } from "@/lib/calendar-types";
import { monthGrid, monthOf, parseKey, type DayKey, type MonthKey } from "@/lib/calendar-dates";
import { EventChip } from "./EventChip";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_VISIBLE = 3;

export function MonthGrid({
   month, today, selectedDay, byDay, onSelect,
}: {
  month: MonthKey;
  today: DayKey;
  selectedDay: DayKey | null;
  byDay: Map<DayKey, CalendarEvent[]>;
  onSelect: (e: CalendarEvent) => void;
}) {
  const days = monthGrid(month);
  const [expanded, setExpanded] = useState<DayKey | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid grid-cols-7 border-b bg-muted/40">
        {WEEKDAYS.map((d) => (
          <div key={d} className="px-2 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:px-3">
            <span className="sm:hidden">{d[0]}</span>
            <span className="hidden sm:inline">{d}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((k, i) => {
          const events = byDay.get(k) ?? [];
          const inMonth = monthOf(k) === month;
          const isToday = k === today;
          const showAll = expanded === k;
          const visible = showAll ? events : events.slice(0, MAX_VISIBLE);
          return (
            <div
              key={k}
               data-selected-day={k === selectedDay || undefined}
               aria-label={k === selectedDay ? `${k}, selected date` : undefined}
              className={cn(
                "min-h-20 min-w-0 border-b border-r p-1 sm:min-h-32 sm:p-1.5",
                (i + 1) % 7 === 0 && "border-r-0",
                i >= days.length - 7 && "border-b-0",
                !inMonth && "bg-muted/30",
                 k === selectedDay && "bg-accent ring-2 ring-inset ring-primary",
              )}
            >
              <div className="mb-1 flex items-center px-1">
                <span
                  className={cn(
                    "grid h-7 min-w-7 place-items-center rounded-full font-display text-base sm:text-lg",
                    inMonth ? "text-foreground" : "text-muted-foreground/60",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  {parseKey(k).d}
                </span>
              </div>
              {/* Mobile: dots only */}
              <div className="flex flex-col gap-1 sm:hidden">
                {events.slice(0, 2).map((e) => (
                  <button key={e.id} type="button" onClick={() => onSelect(e)} aria-label={e.title}
                    className="flex min-h-6 w-full items-center justify-center rounded" style={{ backgroundColor: `color-mix(in oklab, ${eventColor(e)} 22%, transparent)` }}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: eventColor(e) }} />
                  </button>
                ))}
                {events.length > 2 && <button type="button" onClick={() => onSelect(events[2]!)} aria-label={`${events.length - 2} more events`} className="min-h-6 text-[11px] font-medium text-primary">+{events.length - 2}</button>}
              </div>
              <div className="hidden space-y-0.5 sm:block">
                {visible.map((e) => <EventChip key={e.id} event={e} onSelect={onSelect} />)}
                {events.length > MAX_VISIBLE && (
                  <button type="button" onClick={() => setExpanded(showAll ? null : k)}
                    className="px-1.5 text-xs font-medium text-primary hover:underline">
                    {showAll ? "Show less" : `+${events.length - MAX_VISIBLE} more`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
