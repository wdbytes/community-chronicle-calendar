import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { z } from "zod";
import { listCategories, listEvents } from "@/lib/calendar.functions";
import type { CalendarEvent } from "@/lib/calendar-types";
import { dayKeyInTz, eventDays, isoRange, monthGrid, monthOf, shiftMonth, type DayKey } from "@/lib/calendar-dates";
import { CalendarToolbar } from "@/components/calendar/CalendarToolbar";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { AgendaList } from "@/components/calendar/AgendaList";
import { EventDetailDialog } from "@/components/calendar/EventDetailDialog";
import { CategoryLegend } from "@/components/calendar/CategoryLegend";

const searchSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  view: z.enum(["month", "list"]).optional(),
});

const categoriesQuery = queryOptions({ queryKey: ["categories"], queryFn: () => listCategories(), staleTime: 300_000 });
const eventsQuery = (month: string) => {
  const grid = monthGrid(month);
  const range = isoRange(grid[0]!, grid[grid.length - 1]!);
  return queryOptions({ queryKey: ["events", month], queryFn: () => listEvents({ data: range }), staleTime: 60_000 });
};

export const Route = createFileRoute("/")({
  validateSearch: (s) => searchSchema.parse(s),
  loaderDeps: ({ search }) => ({ month: search.month }),
  loader: async ({ context, deps }) => {
    const month = deps.month ?? monthOf(dayKeyInTz(new Date()));
    await Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(eventsQuery(month)),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Community Calendar — Local Events" },
      { name: "description", content: "Browse upcoming community events: arts, education, government meetings, family activities and more." },
      { property: "og:title", content: "Community Calendar — Local Events" },
      { property: "og:description", content: "Browse upcoming community events near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
  errorComponent: ({ error }) => <div role="alert" className="p-8 text-destructive">{error instanceof Error ? error.message : String(error)}</div>,
  notFoundComponent: () => <div className="p-8">Not found.</div>,
});

function CalendarPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const today = dayKeyInTz(new Date());
  const month = search.month ?? monthOf(today);
  const view = search.view ?? "month";
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: events } = useSuspenseQuery(eventsQuery(month));
  const [selected, setSelected] = useState<CalendarEvent | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<DayKey, CalendarEvent[]>();
    for (const e of events) for (const k of eventDays(e.starts_at, e.ends_at)) {
      const list = map.get(k) ?? [];
      list.push(e);
      map.set(k, list);
    }
    for (const list of map.values()) list.sort((a, b) => Number(b.all_day) - Number(a.all_day) || a.starts_at.localeCompare(b.starts_at));
    return map;
  }, [events]);

  const agendaDays = useMemo(
    () => [...byDay.entries()].filter(([k]) => monthOf(k) === month).sort(([a], [b]) => a.localeCompare(b)),
    [byDay, month],
  );

  const go = (next: { month?: string; view?: "month" | "list" }) =>
    navigate({ search: (prev) => ({ ...prev, ...next }) });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-4 py-6 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Community Calendar</p>
            <h1 className="mt-1 font-display text-3xl text-foreground sm:text-4xl">What's happening around town</h1>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        <CalendarToolbar
          month={month}
          view={view}
          onPrev={() => go({ month: shiftMonth(month, -1) })}
          onNext={() => go({ month: shiftMonth(month, 1) })}
          onToday={() => go({ month: monthOf(today) })}
          onView={(v) => go({ view: v })}
        />
        <CategoryLegend categories={categories} />
        {view === "month" ? (
          <MonthGrid month={month} today={today} byDay={byDay} onSelect={setSelected} />
        ) : (
          <AgendaList days={agendaDays} today={today} onSelect={setSelected} />
        )}
      </main>
      <EventDetailDialog event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
