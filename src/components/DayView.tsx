"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { dayNum, fromKey } from "@/lib/dates";
import { db, type Session } from "@/lib/db";
import { Check, Chevron, Plus } from "./icons";
import { FEEL, FeelBars } from "./ui";
import { WorkoutText } from "./WorkoutText";

function SessionCard({ s, index, onOpen }: { s: Session; index: number; onOpen: () => void }) {
  const comments = useLiveQuery(() => db.comments.where("sessionId").equals(s.id).count(), [s.id]) ?? 0;
  return (
    <button
      onClick={onOpen}
      style={{ animationDelay: `${index * 60}ms` }}
      className="anim-rise group relative w-full overflow-hidden rounded-[26px] border border-line bg-surface text-left transition active:scale-[0.985]"
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${s.completed ? "bg-done" : "bg-accent"}`} />
      <div className="flex items-start gap-4 px-5 pt-5 pb-4">
        <span className="font-display pt-0.5 text-[22px] font-extrabold leading-none text-faint tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display truncate text-[26px] font-extrabold uppercase leading-[0.95] tracking-wide">{s.title}</h3>
          <div className="mt-2.5">
            <WorkoutText text={s.workout} preview />
          </div>
        </div>
        <Chevron className="mt-1 h-5 w-5 shrink-0 text-faint transition group-active:translate-x-0.5" />
      </div>
      <div className="flex items-center gap-2 border-t border-line px-5 py-3 text-[13px] font-medium">
        {s.completed ? (
          <span className="flex items-center gap-1.5 text-done">
            <Check className="h-4 w-4" /> Done
          </span>
        ) : (
          <span className="text-muted">Planned</span>
        )}
        {s.feel !== null && (
          <span className="flex items-center gap-1.5 text-accent">
            <span className="text-faint">·</span>
            <FeelBars value={s.feel} /> {FEEL[s.feel].label}
          </span>
        )}
        {comments > 0 && (
          <span className="ml-auto text-muted">
            {comments} {comments === 1 ? "note" : "notes"}
          </span>
        )}
      </div>
    </button>
  );
}

export function DayView({
  date,
  today,
  sessions,
  onOpen,
  onAdd,
}: {
  date: string;
  today: string;
  sessions: Session[];
  onOpen: (id: string) => void;
  onAdd: () => void;
}) {
  const d = fromKey(date);
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long" });
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  const done = sessions.filter((s) => s.completed).length;
  const rel = date === today ? "Today" : weekday;

  return (
    <section key={date} className="px-4">
      <div className="anim-fade mb-4 flex items-end justify-between px-1">
        <div className="flex items-end gap-3">
          <span className="font-display text-[64px] font-black leading-[0.8] tabular-nums">{String(dayNum(date)).padStart(2, "0")}</span>
          <div className="pb-0.5">
            <p className={`text-[13px] font-semibold uppercase tracking-[0.16em] ${date === today ? "text-accent" : "text-muted"}`}>{rel}</p>
            <p className="font-display text-[22px] font-extrabold uppercase leading-none">{month}</p>
          </div>
        </div>
        {sessions.length > 0 && (
          <p className="pb-1 text-[13px] font-medium text-muted tabular-nums">
            {done}/{sessions.length} done
          </p>
        )}
      </div>

      <div className="space-y-3">
        {sessions.map((s, i) => (
          <SessionCard key={s.id} s={s} index={i} onOpen={() => onOpen(s.id)} />
        ))}
        {sessions.length === 0 && (
          <div className="anim-rise rounded-[26px] border border-dashed border-line px-6 py-9 text-center">
            <p className="font-display text-[26px] font-extrabold uppercase leading-none text-muted">Rest day</p>
            <p className="mt-2 text-[15px] text-faint">Nothing planned. Recover or add a session.</p>
            <button
              onClick={onAdd}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-surface-2 px-5 py-2.5 text-[15px] font-semibold text-accent transition active:scale-95"
            >
              <Plus className="h-4 w-4" /> Add session
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
