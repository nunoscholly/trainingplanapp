"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { addDays, addMonths, monthGrid, monthLabel, todayKey, weekDays } from "@/lib/dates";
import { db, importSessions, type Session } from "@/lib/db";
import { samplePlan } from "@/lib/sample";
import { MonthGrid, WeekStrip } from "./Calendar";
import { DayView } from "./DayView";
import { Calendar, Chevron, Plus, Spark, Upload } from "./icons";
import { SessionView } from "./SessionView";
import { CopySheet, ProfileSheet, SessionFormSheet } from "./Sheets";
import { IconButton } from "./ui";

type SheetState =
  | { kind: "add" }
  | { kind: "edit"; id: string }
  | { kind: "copy"; id: string }
  | { kind: "profile" }
  | null;

export default function App() {
  const [today, setToday] = useState(todayKey);
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Keep "today" right if the app stays open past midnight.
  useEffect(() => {
    const t = setInterval(() => setToday(todayKey()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Load the neighbouring week or month too, so the page sliding in during a swipe already shows its sessions.
  const from = month ? monthGrid(addMonths(selected, -1))[0] : weekDays(addDays(selected, -7))[0];
  const to = month ? monthGrid(addMonths(selected, 1))[41] : weekDays(addDays(selected, 7))[6];
  const sessions = useLiveQuery(() => db.sessions.where("date").between(from, to, true, true).toArray(), [from, to]);
  const total = useLiveQuery(() => db.sessions.count());

  const byDate = useMemo(() => {
    const m = new Map<string, Session[]>();
    for (const s of sessions ?? []) m.set(s.date, [...(m.get(s.date) ?? []), s]);
    for (const list of m.values()) list.sort((a, b) => a.order - b.order);
    return m;
  }, [sessions]);

  const step = useCallback((dir: 1 | -1) => setSelected((d) => (month ? addMonths(d, dir) : addDays(d, dir * 7))), [month]);
  const closeSheet = useCallback(() => setSheet(null), []);

  const daySessions = byDate.get(selected) ?? [];
  const empty = total === 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="pt-safe sticky top-0 z-30 border-b border-line bg-bg/85 pb-3 backdrop-blur-xl">
        <div className="mb-4 flex items-center gap-2 px-4">
          <button
            onClick={() => setMonth((m) => !m)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-full py-1 pr-2 transition active:opacity-70"
            aria-label={month ? "Show week" : "Show month"}
          >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border transition ${month ? "border-accent bg-accent-soft" : "border-line bg-surface"} text-accent`}>
              <Calendar className="h-5 w-5" />
            </span>
            <span className="font-display truncate text-[30px] font-extrabold uppercase leading-none tracking-wide">{monthLabel(selected)}</span>
            <Chevron className={`h-4 w-4 shrink-0 text-muted transition-transform ${month ? "-rotate-90" : "rotate-90"}`} />
          </button>
          <IconButton label="Add session" tone="accent" onClick={() => setSheet({ kind: "add" })}>
            <Plus className="h-6 w-6" />
          </IconButton>
          <button
            aria-label="Profile and import"
            onClick={() => setSheet({ kind: "profile" })}
            className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-[20px] font-extrabold transition active:scale-90"
          >
            T
          </button>
        </div>

        {month ? (
          <MonthGrid selected={selected} today={today} byDate={byDate} onSelect={setSelected} onPrev={() => step(-1)} onNext={() => step(1)} />
        ) : (
          <WeekStrip selected={selected} today={today} byDate={byDate} onSelect={setSelected} onPrev={() => step(-1)} onNext={() => step(1)} />
        )}

        <div className="mt-2 flex items-center justify-between px-4">
          <button aria-label="Previous" onClick={() => step(-1)} className="p-2 text-muted active:text-accent">
            <Chevron className="h-4 w-4 rotate-180" />
          </button>
          {selected !== today ? (
            <button onClick={() => setSelected(today)} className="rounded-full bg-surface-2 px-3.5 py-1 text-[13px] font-semibold text-accent active:scale-95">
              Jump to today
            </button>
          ) : (
            <span className="text-[12px] font-medium text-faint">Swipe to change {month ? "month" : "week"}</span>
          )}
          <button aria-label="Next" onClick={() => step(1)} className="p-2 text-muted active:text-accent">
            <Chevron className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 pt-6 pb-16">
        {empty ? (
          <Welcome today={today} onImport={() => setSheet({ kind: "profile" })} onAdd={() => setSheet({ kind: "add" })} onToast={setToast} />
        ) : (
          sessions && <DayView date={selected} today={today} sessions={daySessions} onOpen={setOpenId} onAdd={() => setSheet({ kind: "add" })} />
        )}
      </div>

      {openId && (
        <SessionView
          id={openId}
          onClose={() => setOpenId(null)}
          onEdit={() => setSheet({ kind: "edit", id: openId })}
          onCopy={() => setSheet({ kind: "copy", id: openId })}
        />
      )}

      {sheet?.kind === "add" && (
        <SessionFormSheet
          date={selected}
          onClose={closeSheet}
          onSaved={(id, date) => {
            setSheet(null);
            setSelected(date);
            setOpenId(id);
          }}
        />
      )}
      {sheet?.kind === "edit" && (
        <SessionFormSheet
          id={sheet.id}
          date={selected}
          onClose={closeSheet}
          onSaved={(_, date) => {
            setSheet(null);
            setSelected(date);
          }}
        />
      )}
      {sheet?.kind === "copy" && (
        <CopySheet
          id={sheet.id}
          date={selected}
          onClose={closeSheet}
          onCopied={(date) => {
            setSheet(null);
            setOpenId(null);
            setSelected(date);
            setToast("Session copied");
          }}
        />
      )}
      {sheet?.kind === "profile" && <ProfileSheet today={today} onClose={closeSheet} onToast={setToast} />}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-safe">
          <div className="anim-rise mb-2 rounded-full border border-line bg-surface-2 px-5 py-3 text-[14px] font-semibold shadow-2xl">{toast}</div>
        </div>
      )}
    </main>
  );
}

function Welcome({ today, onImport, onAdd, onToast }: { today: string; onImport: () => void; onAdd: () => void; onToast: (m: string) => void }) {
  return (
    <section className="px-4">
      <div className="anim-rise relative overflow-hidden rounded-[30px] border border-line bg-surface px-6 pt-8 pb-6">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-accent opacity-25 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Tempo</p>
        <h1 className="font-display mt-2 text-[52px] font-black uppercase leading-[0.85]">
          Train
          <br />
          the plan.
        </h1>
        <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-muted">
          Your sessions in a calendar. Log how each one felt and keep notes, all on your phone.
        </p>
        <div className="mt-7 space-y-2">
          <button
            onClick={async () => {
              const { added } = await importSessions(samplePlan(today));
              onToast(`Added ${added} sample sessions`);
            }}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[17px] font-semibold text-accent-ink transition active:scale-[0.98]"
          >
            <Spark className="h-5 w-5" /> Load sample plan
          </button>
          <button onClick={onImport} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface-2 text-[17px] font-semibold transition active:scale-[0.98]">
            <Upload className="h-5 w-5" /> Import FITR export
          </button>
          <button onClick={onAdd} className="h-12 w-full text-[15px] font-semibold text-muted active:text-accent">
            or add your first session
          </button>
        </div>
      </div>
    </section>
  );
}
