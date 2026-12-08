import { describe, expect, it } from "vitest";
import { addMonths, monthGrid, startOfWeek, weekDays } from "./dates";

describe("dates", () => {
  it("starts weeks on Monday", () => {
    expect(startOfWeek("2026-12-08")).toBe("2026-12-07");
    expect(startOfWeek("2026-12-13")).toBe("2026-12-07");
    expect(startOfWeek("2026-12-07")).toBe("2026-12-07");
    expect(weekDays("2026-12-08")).toEqual([
      "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13",
    ]);
  });

  it("builds a 42 day month grid from Monday", () => {
    const g = monthGrid("2026-12-15");
    expect(g).toHaveLength(42);
    expect(g[0]).toBe("2026-11-30");
    expect(g).toContain("2026-12-31");
  });

  it("clamps month jumps to the last day", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-12-08", 1)).toBe("2027-01-08");
  });
});
