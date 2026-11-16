import { CALENDAR_TZ } from "./calendar-dates";
import type { EventStatus } from "./calendar-types";

/** Statuses an administrator can set, with the labels shown in the dashboard. */
export const STATUS_OPTIONS: { value: EventStatus; label: string }[] = [
  { value: "published", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

export const statusLabel = (s: EventStatus): string =>
  STATUS_OPTIONS.find((o) => o.value === s)?.label ??
  s.charAt(0).toUpperCase() + s.slice(1);

function tzParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CALENDAR_TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get("year"), m: get("month"), d: get("day"), hh: get("hour") % 24, mm: get("minute"), ss: get("second") };
}

/** ISO instant -> "YYYY-MM-DDTHH:mm" wall time in the community zone, for datetime-local inputs. */
export function isoToLocalInput(iso: string): string {
  const p = tzParts(new Date(iso));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.hh)}:${pad(p.mm)}`;
}

/** ISO instant -> "YYYY-MM-DD" wall date in the community zone, for date inputs. */
export function isoToDateInput(iso: string): string {
  return isoToLocalInput(iso).slice(0, 10);
}

function tzOffsetMs(date: Date): number {
  const p = tzParts(date);
  return Date.UTC(p.y, p.m - 1, p.d, p.hh, p.mm, p.ss) - date.getTime();
}

/** "YYYY-MM-DDTHH:mm" wall time in the community zone -> UTC ISO instant. */
export function localInputToIso(value: string): string {
  const [datePart = "", timePart = "00:00"] = value.split("T");
  const [y = 1970, m = 1, d = 1] = datePart.split("-").map(Number);
  const [hh = 0, mm = 0] = timePart.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let ts = guess - tzOffsetMs(new Date(guess));
  const refined = guess - tzOffsetMs(new Date(ts));
  if (refined !== ts) ts = refined; // DST boundary
  return new Date(ts).toISOString();
}
