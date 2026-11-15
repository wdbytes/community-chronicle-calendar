import { describe, expect, it } from "vitest";
import { monthGrid, eventDays, shiftMonth } from "./calendar-dates";

describe("calendar dates", () => {
  it("November 2026 grid starts Monday Oct 26 and ends Sunday Nov 29", () => {
    const g = monthGrid("2026-11");
    expect(g[0]).toBe("2026-10-26");
    expect(g.at(-1)).toBe("2026-11-29");
    expect(g.length).toBe(35);
  });
  it("shifts across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });
  it("evening event stays on its local day", () => {
    // 7pm New York on Nov 9 = 00:00 UTC Nov 10
    expect(eventDays("2026-11-10T00:00:00Z", "2026-11-10T01:00:00Z")).toEqual(["2026-11-09"]);
  });
});
