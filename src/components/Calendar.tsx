"use client";

import { addDays, addMonths, dayNum, monthGrid, sameMonth, startOfWeek, weekDays } from "@/lib/dates";
import type { Session } from "@/lib/db";
import { SwipePager } from "./ui";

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
  return (
    <SwipePager pageKey={startOfWeek(selected)} onPrev={onPrev} onNext={onNext}>
      {(offset) => {
        const sel = offset ? addDays(selected, offset * 7) : selected;
        return (
          <div className="grid grid-cols-7 px-3">
            {weekDays(sel).map((d, i) => (
              <div key={d} className="flex flex-col items-center">
                <span className={`mb-1 text-[12px] font-semibold tracking-wider ${i > 4 ? "text-faint" : "text-muted"}`}>
                  {LETTERS[i]}
                </span>
                <DayCell
                  date={d}
                  selected={d === sel}
                  today={d === today}
                  sessions={byDate.get(d)}
                  onSelect={() => onSelect(d)}
                />
              </div>
            ))}
          </div>
        );
      }}
    </SwipePager>
  );
}

export function MonthGrid({ selected, today, byDate, onSelect, onPrev, onNext }: Props) {
  return (
    <div className="anim-fade">
      <div className="grid grid-cols-7 px-3">
        {LETTERS.map((l, i) => (
          <span key={i} className={`mb-1 text-center text-[12px] font-semibold tracking-wider ${i > 4 ? "text-faint" : "text-muted"}`}>
            {l}
          </span>
        ))}
      </div>
      <SwipePager pageKey={selected.slice(0, 7)} onPrev={onPrev} onNext={onNext}>
        {(offset) => {
          const sel = offset ? addMonths(selected, offset) : selected;
          const grid = monthGrid(sel);
          const rows = grid.slice(35).some((d) => sameMonth(d, sel)) ? 6 : 5;
          return (
            <div className="grid grid-cols-7 gap-y-0.5 px-3">
              {grid.slice(0, rows * 7).map((d) => (
                <DayCell
                  key={d}
                  compact
                  date={d}
                  selected={d === sel}
                  today={d === today}
                  dim={!sameMonth(d, sel)}
                  sessions={byDate.get(d)}
                  onSelect={() => onSelect(d)}
                />
              ))}
            </div>
          );
        }}
      </SwipePager>
    </div>
  );
}
