import { describe, expect, it } from "vitest";
import { CALENDAR_TZ, dayKeyInTz, monthOf, monthGrid, eventDays, shiftMonth } from "./calendar-dates";
import { TZDate } from "react-day-picker";

describe("calendar dates", () => {
  it("keeps a picker-selected day and destination month in the community time zone", () => {
    const date = new TZDate(2027, 0, 1, 12, CALENDAR_TZ);
    expect(dayKeyInTz(date)).toBe("2027-01-01");
    expect(monthOf(dayKeyInTz(date))).toBe("2027-01");
  });
  it("November 2026 grid starts Monday Oct 26 and ends Sunday Dec 6", () => {
    const g = monthGrid("2026-11");
    expect(g[0]).toBe("2026-10-26");
    expect(g.at(-1)).toBe("2026-12-06");
    expect(g.length).toBe(42);
  });
  it("shifts across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });
  it("evening event stays on its local day", () => {
    // 7pm New York on Nov 9 = 00:00 UTC Nov 10
    expect(eventDays("2026-11-10T00:00:00Z", "2026-11-10T01:00:00Z")).toEqual(["2026-11-09"]);
  });
});
