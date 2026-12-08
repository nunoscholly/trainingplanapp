import { addDays, startOfWeek } from "./dates";
import type { ParsedSession } from "./parseFitr";

type Template = { title: string; workout: string };

const WEEK: (Template[] | null)[] = [
  [
    {
      title: "Upper Strength",
      workout: `10min Easy Warm-Up (Row or Run) - Zone 2
5min Mobility

4x6 Weighted Pull Ups
90sec Rest

4x8 Bench Press
4x10 Cable Row
60sec Rest

3x12 DB Shoulder Press
3x40sec Dead Hang
60sec Rest

Finisher
3 Rounds: 200m Farmers Carry, 10 Hanging Leg Raises`,
    },
  ],
  [
    {
      title: "Intervals",
      workout: `2km Run @EASY
Drills + Dynamic Stretching
3x80m Strides with easy walk back

6x1000m @Threshold
90sec easy jog between

2km Run @EASY
Stretching`,
    },
  ],
  [
    {
      title: "Lower Strength",
      workout: `10min Easy Warm-Up
Mobility: ATG Split Squats, Good Mornings

5x3 Back Squat
120sec Rest

3x8 Romanian Deadlift (slow eccentric)
3x3 Box Jumps
60sec Rest

3x10 Bulgarian Split Squat per leg
3x16 Walking Lunges
60sec Rest`,
    },
  ],
  [
    {
      title: "Easy Run",
      workout: `40-50min Run @EASY (Zone 2)
Keep it conversational

Stretching + Foam Rolling`,
    },
  ],
  [
    {
      title: "WOD",
      workout: `20min EMOM
Min 1: 12 Wall Balls @9
Min 2: 15cal Row
Min 3: 10 Burpee Broad Jumps
Min 4: 80m Sandbag Lunges

Cool-Down: 10min easy bike`,
    },
  ],
  [
    {
      title: "Long Run",
      workout: `75-90min Run @EASY
Last 15min @Marathon Pace

Stretching`,
    },
  ],
  null,
];

/** About two weeks of generic sessions starting this week. Rest days stay empty. */
export function samplePlan(fromKey: string): ParsedSession[] {
  const start = startOfWeek(fromKey);
  const out: ParsedSession[] = [];
  for (let w = 0; w < 2; w++) {
    WEEK.forEach((day, i) => {
      day?.forEach((t, order) =>
        out.push({
          date: addDays(start, w * 7 + i),
          title: t.title,
          workout: t.workout,
          note: null,
          completed: false,
          feel: null,
          order,
        }),
      );
    });
  }
  return out;
}
