import { useRef, useState } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { TZDate } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CALENDAR_TZ, dayKeyInTz, formatDayLong, monthLabel, parseKey, type DayKey, type MonthKey } from "@/lib/calendar-dates";

export type CalendarView = "month" | "list" | "both";

export function CalendarToolbar({
  month, view, selectedDay, today, onDate, onPrev, onNext, onToday, onView,
}: {
  month: MonthKey; view: CalendarView;
  selectedDay: DayKey | null; today: DayKey; onDate: (day: DayKey) => void;
  onPrev: () => void; onNext: () => void; onToday: () => void; onView: (v: CalendarView) => void;
}) {
  const [open, setOpen] = useState(false);
  const dateTrigger = useRef<HTMLButtonElement>(null);
  const { y, m, d } = parseKey(selectedDay ?? `${month}-01`);
  const { y: todayYear, m: todayMonth, d: todayDate } = parseKey(today);
  const pickerDate = new TZDate(y, m - 1, d, 12, CALENDAR_TZ);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous month"><ChevronLeft /></Button>
        <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next month"><ChevronRight /></Button>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button ref={dateTrigger} variant="outline" size="icon" aria-label="Choose date" title={selectedDay ? formatDayLong(selectedDay) : "Choose date"}>
              <CalendarIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start" onCloseAutoFocus={(event) => {
            event.preventDefault();
            dateTrigger.current?.focus({ preventScroll: true });
          }}>
            <Calendar mode="single" timeZone={CALENDAR_TZ} weekStartsOn={1}
              today={new TZDate(todayYear, todayMonth - 1, todayDate, 12, CALENDAR_TZ)}
              defaultMonth={pickerDate} selected={selectedDay ? pickerDate : undefined}
              captionLayout="dropdown" startMonth={new TZDate(1900, 0, 1, CALENDAR_TZ)} endMonth={new TZDate(2100, 11, 31, CALENDAR_TZ)}
              onSelect={(date) => { if (date) { onDate(dayKeyInTz(date)); setOpen(false); } }}
              autoFocus className="p-3 pointer-events-auto" />
          </PopoverContent>
        </Popover>
        <Button variant="outline" size="sm" onClick={onToday}>Today</Button>
        <h2 className="ml-2 truncate font-display text-2xl text-foreground sm:text-3xl">{monthLabel(month)}</h2>
      </div>
      <ToggleGroup type="single" variant="outline" size="sm" value={view} onValueChange={(v) => v && onView(v as CalendarView)}>
        <ToggleGroupItem value="month" className="px-4">Month</ToggleGroupItem>
        <ToggleGroupItem value="list" className="px-4">List</ToggleGroupItem>
        <ToggleGroupItem value="both" className="px-4">Month + List</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
