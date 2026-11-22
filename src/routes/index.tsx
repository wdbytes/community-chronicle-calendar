import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { filterEvents } from "@/lib/calendar-filters";
import vocLogo from "@/assets/voc-logo.png.asset.json";

const searchSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  view: z.enum(["month", "list", "both"]).optional(),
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
  const [disabledCategories, setDisabledCategories] = useState<Set<string>>(() => new Set());
  const [selectedDay, setSelectedDay] = useState<DayKey | null>(null);
  const activeDay = selectedDay && monthOf(selectedDay) === month ? selectedDay : null;
  const visibleEvents = useMemo(() => filterEvents(events, disabledCategories), [events, disabledCategories]);

  const byDay = useMemo(() => {
    const map = new Map<DayKey, CalendarEvent[]>();
    for (const e of visibleEvents) for (const k of eventDays(e.starts_at, e.ends_at)) {
      const list = map.get(k) ?? [];
      list.push(e);
      map.set(k, list);
    }
    for (const list of map.values()) list.sort((a, b) => Number(b.all_day) - Number(a.all_day) || a.starts_at.localeCompare(b.starts_at));
    return map;
  }, [visibleEvents]);

  const agendaDays = useMemo(
    () => {
      const days = new Map(byDay);
      if (activeDay && !days.has(activeDay)) days.set(activeDay, []);
      return [...days.entries()].filter(([k]) => monthOf(k) === month).sort(([a], [b]) => a.localeCompare(b));
    },
    [byDay, month, activeDay],
  );

  const go = (next: { month?: string; view?: "month" | "list" | "both" }) =>
    navigate({ search: (prev) => ({ ...prev, ...next }), resetScroll: false });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-6 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <img src={vocLogo.url} alt="The Voice of Orange County" width={720} height={469} className="h-9 w-auto shrink-0 object-contain sm:h-12" />
            <div className="min-w-0">
              <p className="font-display text-xs font-semibold text-brand-highlight uppercase">Community Calendar</p>
              <h1 className="mt-1 font-display text-3xl font-medium text-foreground sm:text-4xl">What's happening around town</h1>
            </div>
          </div>
          <Button asChild><Link to="/submit"><Plus />Submit an Event</Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        <CalendarToolbar
          month={month}
          view={view}
           today={today}
           selectedDay={activeDay}
           onDate={(day) => { setSelectedDay(day); go({ month: monthOf(day) }); }}
          onPrev={() => go({ month: shiftMonth(month, -1) })}
          onNext={() => go({ month: shiftMonth(month, 1) })}
          onToday={() => go({ month: monthOf(today) })}
          onView={(v) => go({ view: v })}
        />
        <CategoryLegend categories={categories} disabled={disabledCategories}
          onToggle={(id, enabled) => setDisabledCategories((prev) => {
            const next = new Set(prev);
            if (enabled) next.delete(id); else next.add(id);
            return next;
          })}
          onSelectAll={() => setDisabledCategories(new Set())}
          onClearAll={() => setDisabledCategories(new Set(categories.map((c) => c.id)))} />
        {view !== "list" && <MonthGrid month={month} today={today} selectedDay={activeDay} byDay={byDay} onSelect={setSelected} />}
        {view !== "month" && <AgendaList days={agendaDays} today={today} selectedDay={activeDay} onSelect={setSelected} />}
      </main>
      <EventDetailDialog event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
