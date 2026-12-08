import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseFitr } from "./parseFitr";

const sample = `# FITR Training Data
## 2025-02-17 (Mon)
**Plan:** Nuno | Performance: 2/3
### Upper (section)
**Workout:**
4x5 Pull Ups

90sec Rest

**Performance Note:**
max klimmzüge: 4
Completed: true
### WOD (section)
**Workout:**
20 EMOM
Completed: false

---
## 2025-02-18 (Tue)
**Plan:** Nuno | Performance: 0/3
### Rest Day / Shakeout (section)
**Workout:**
Lets go
Completed: false
`;

describe("parseFitr", () => {
  it("parses days, sections, notes and completion", () => {
    const s = parseFitr(sample);
    expect(s).toHaveLength(3);
    expect(s[0]).toEqual({
      date: "2025-02-17",
      title: "Upper",
      workout: "4x5 Pull Ups\n\n90sec Rest",
      note: "max klimmzüge: 4",
      completed: true,
      feel: 2,
      order: 0,
    });
    expect(s[1]).toMatchObject({ title: "WOD", completed: false, feel: null, note: null, order: 1 });
    expect(s[2]).toMatchObject({ date: "2025-02-18", title: "Rest Day / Shakeout", workout: "Lets go" });
  });

  const real = join(homedir(), "Downloads/fitr_training_data_feb2025_apr2026.md");
  it.runIf(existsSync(real))("parses the real export", () => {
    const s = parseFitr(readFileSync(real, "utf8"));
    expect(s).toHaveLength(532);
    expect(new Set(s.map((x) => x.date)).size).toBe(413);
    expect(s.filter((x) => x.note).length).toBeGreaterThan(370);
    expect(s.filter((x) => x.title === "Challenge")).toHaveLength(2);
    expect(s.every((x) => !/\((section|challenge)\)|^null$/.test(x.title))).toBe(true);
    expect(s.at(-1)).toMatchObject({ date: "2026-04-05", completed: false });
  });
});
