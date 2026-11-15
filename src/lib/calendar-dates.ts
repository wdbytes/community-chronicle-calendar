// All calendar math uses one community time zone so server and browser render identically.
export const CALENDAR_TZ = "America/New_York";

export type DayKey = string; // YYYY-MM-DD

const pad = (n: number) => String(n).padStart(2, "0");
export const keyOf = (y: number, m: number, d: number): DayKey => `${y}-${pad(m)}-${pad(d)}`;

export function parseKey(k: DayKey) {
  const [y = 1970, m = 1, d = 1] = k.split("-").map(Number);
  return { y, m, d };
}

/** Validate a day key without converting through the browser's time zone. */
export function isDayKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { y, m, d } = parseKey(value);
  const date = new Date(Date.UTC(y, m - 1, d));
  return keyOf(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()) === value;
}

/** Day key of an instant in the calendar time zone. */
export function dayKeyInTz(iso: string | Date): DayKey {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CALENDAR_TZ, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(iso));
  return parts; // en-CA => YYYY-MM-DD
}

export function addDays(k: DayKey, n: number): DayKey {
  const { y, m, d } = parseKey(k);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return keyOf(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/** Monday-first weekday index 0..6 */
export function weekdayMon(k: DayKey) {
  const { y, m, d } = parseKey(k);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

export type MonthKey = string; // YYYY-MM
export const monthOf = (k: DayKey): MonthKey => k.slice(0, 7);

export function shiftMonth(mk: MonthKey, n: number): MonthKey {
  const [y = 1970, m = 1] = mk.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}`;
}

/** 42 (or 35) day keys covering the month, Monday through Sunday. */
export function monthGrid(mk: MonthKey): DayKey[] {
  const first = `${mk}-01`;
  const start = addDays(first, -weekdayMon(first));
  const nextFirst = `${shiftMonth(mk, 1)}-01`;
  const days: DayKey[] = [];
  let cur = start;
  while (cur < nextFirst || days.length % 7 !== 0) {
    days.push(cur);
    cur = addDays(cur, 1);
  }
  return days;
}

/** UTC ISO bounds generously covering a range of day keys (padded by a day for TZ offsets). */
export function isoRange(fromKey: DayKey, toKeyExclusive: DayKey) {
  const a = parseKey(addDays(fromKey, -1));
  const b = parseKey(addDays(toKeyExclusive, 1));
  return {
    from: new Date(Date.UTC(a.y, a.m - 1, a.d)).toISOString(),
    to: new Date(Date.UTC(b.y, b.m - 1, b.d)).toISOString(),
  };
}

export function monthLabel(mk: MonthKey) {
  const [y = 1970, m = 1] = mk.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, 1)));
}

export function formatDayLong(k: DayKey) {
  const { y, m, d } = parseKey(k);
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: CALENDAR_TZ })
    .format(new Date(iso)).replace(" AM", " am").replace(" PM", " pm");
}

export function formatTimeRange(start: string, end: string | null, allDay: boolean) {
  if (allDay) return "All day";
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start);
}

/** Every day key an event occupies. */
export function eventDays(start: string, end: string | null): DayKey[] {
  const s = dayKeyInTz(start);
  const e = end ? dayKeyInTz(end) : s;
  const out: DayKey[] = [];
  for (let k = s; k <= e && out.length < 62; k = addDays(k, 1)) out.push(k);
  return out;
}
