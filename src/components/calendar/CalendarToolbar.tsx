import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { monthLabel, type MonthKey } from "@/lib/calendar-dates";

export type CalendarView = "month" | "list";

export function CalendarToolbar({
  month, view, onPrev, onNext, onToday, onView,
}: {
  month: MonthKey; view: CalendarView;
  onPrev: () => void; onNext: () => void; onToday: () => void; onView: (v: CalendarView) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous month"><ChevronLeft /></Button>
        <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next month"><ChevronRight /></Button>
        <Button variant="outline" size="sm" onClick={onToday}>Today</Button>
        <h2 className="ml-2 truncate font-display text-2xl text-foreground sm:text-3xl">{monthLabel(month)}</h2>
      </div>
      <ToggleGroup type="single" variant="outline" size="sm" value={view} onValueChange={(v) => v && onView(v as CalendarView)}>
        <ToggleGroupItem value="month" className="px-4">Month</ToggleGroupItem>
        <ToggleGroupItem value="list" className="px-4">List</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
