"use client";

import { dayNum, monthGrid, sameMonth, weekDays } from "@/lib/dates";
import type { Session } from "@/lib/db";
import { useSwipe } from "./ui";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

type Props = {
  selected: string;
  today: string;
  byDate: Map<string, Session[]>;
  onSelect: (key: string) => void;
  onPrev: () => void;
  onNext: () => void;
};

function Dots({ sessions }: { sessions: Session[] | undefined }) {
  const list = (sessions ?? []).slice(0, 3);
  return (
    <span className="flex h-1.5 items-center justify-center gap-[3px]">
      {list.map((s) => (
        <span key={s.id} className={`h-1.5 w-1.5 rounded-full ${s.completed ? "bg-done" : "bg-faint"}`} />
      ))}
    </span>
  );
}

function DayCell({
  date,
  selected,
  today,
  sessions,
  dim,
  onSelect,
  compact,
}: {
  date: string;
  selected: boolean;
  today: boolean;
  sessions: Session[] | undefined;
  dim?: boolean;
  onSelect: () => void;
  compact?: boolean;
}) {
  const ring = selected
    ? "bg-accent text-accent-ink font-bold"
    : today
      ? "text-accent ring-[1.5px] ring-accent/70"
      : dim
        ? "text-faint"
        : "text-ink";
  return (
    <button onClick={onSelect} className="flex flex-col items-center gap-1.5 py-1 transition active:scale-90">
      <span
        className={`grid place-items-center rounded-full text-[17px] tabular-nums transition-colors ${compact ? "h-9 w-9" : "h-10 w-10"} ${ring}`}
      >
        {dayNum(date)}
      </span>
      <Dots sessions={sessions} />
    </button>
  );
}

export function WeekStrip({ selected, today, byDate, onSelect, onPrev, onNext }: Props) {
  const swipe = useSwipe(onNext, onPrev);
  const days = weekDays(selected);
  return (
    <div {...swipe} className="grid touch-pan-y grid-cols-7 px-3">
      {days.map((d, i) => (
        <div key={d} className="flex flex-col items-center">
          <span className={`mb-1 text-[12px] font-semibold tracking-wider ${i > 4 ? "text-faint" : "text-muted"}`}>
            {LETTERS[i]}
          </span>
          <DayCell
            date={d}
            selected={d === selected}
            today={d === today}
            sessions={byDate.get(d)}
            onSelect={() => onSelect(d)}
          />
        </div>
      ))}
    </div>
  );
}

export function MonthGrid({ selected, today, byDate, onSelect, onPrev, onNext }: Props) {
  const swipe = useSwipe(onNext, onPrev);
  const grid = monthGrid(selected);
  const rows = grid.slice(35).some((d) => sameMonth(d, selected)) ? 6 : 5;
  return (
    <div {...swipe} className="anim-fade touch-pan-y px-3">
      <div className="grid grid-cols-7">
        {LETTERS.map((l, i) => (
          <span key={i} className={`mb-1 text-center text-[12px] font-semibold tracking-wider ${i > 4 ? "text-faint" : "text-muted"}`}>
            {l}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {grid.slice(0, rows * 7).map((d) => (
          <DayCell
            key={d}
            compact
            date={d}
            selected={d === selected}
            today={d === today}
            dim={!sameMonth(d, selected)}
            sessions={byDate.get(d)}
            onSelect={() => onSelect(d)}
          />
        ))}
      </div>
    </div>
  );
}
