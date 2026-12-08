"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { longDate } from "@/lib/dates";
import { addComment, db, deleteComment, deleteSession, updateSession } from "@/lib/db";
import { Back, Check, Copy, More, Pencil, Send, Trash } from "./icons";
import { FEEL, FeelBars, IconButton, PrimaryButton } from "./ui";
import { WorkoutText } from "./WorkoutText";

function timeLabel(ms: number) {
  return new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function SessionView({
  id,
  onClose,
  onEdit,
  onCopy,
}: {
  id: string;
  onClose: () => void;
  onEdit: () => void;
  onCopy: () => void;
}) {
  const s = useLiveQuery(() => db.sessions.get(id), [id]);
  const comments = useLiveQuery(() => db.comments.where("sessionId").equals(id).sortBy("createdAt"), [id]) ?? [];
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (s === undefined) return <div className="fixed inset-0 z-40 mx-auto max-w-md bg-bg" />;
  if (s === null) return null;

  const send = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    await addComment(id, text);
  };

  return (
    <div className="anim-slide fixed inset-0 z-40 mx-auto flex max-w-md flex-col bg-bg">
      <header className="pt-safe flex items-center gap-3 px-4 pb-3">
        <IconButton label="Back" onClick={onClose}>
          <Back className="h-5 w-5" />
        </IconButton>
        <p className="min-w-0 flex-1 truncate text-[14px] font-medium text-muted">{longDate(s.date)}</p>
        <div className="relative">
          <IconButton label="More" onClick={() => { setMenu((m) => !m); setConfirmDelete(false); }}>
            <More className="h-5 w-5" />
          </IconButton>
          {menu && (
            <div className="anim-fade absolute right-0 top-14 z-10 w-52 overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-2xl">
              <MenuItem icon={<Pencil className="h-4 w-4" />} onClick={() => { setMenu(false); onEdit(); }}>Edit</MenuItem>
              <MenuItem icon={<Copy className="h-4 w-4" />} onClick={() => { setMenu(false); onCopy(); }}>Copy to date</MenuItem>
              <MenuItem
                danger
                icon={<Trash className="h-4 w-4" />}
                onClick={async () => {
                  if (!confirmDelete) return setConfirmDelete(true);
                  await deleteSession(id);
                  onClose();
                }}
              >
                {confirmDelete ? "Tap again to delete" : "Delete"}
              </MenuItem>
            </div>
          )}
        </div>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-6" onClick={() => menu && setMenu(false)}>
        <h1 className="font-display anim-rise mb-5 px-1 text-[44px] font-black uppercase leading-[0.9] tracking-wide break-words">
          {s.title}
        </h1>

        <div className="anim-rise rounded-[26px] border border-line bg-surface px-5 py-5" style={{ animationDelay: "60ms" }}>
          <WorkoutText text={s.workout} />
        </div>

        <section className="anim-rise mt-7" style={{ animationDelay: "120ms" }}>
          <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted">How did it feel?</h2>
          <div className="grid grid-cols-4 gap-2">
            {FEEL.map((f) => {
              const on = s.feel === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => updateSession(id, { feel: on ? null : f.value })}
                  className={`flex flex-col items-center gap-2 rounded-2xl border py-3.5 text-[13px] font-semibold transition active:scale-95 ${
                    on ? "anim-pop border-accent bg-accent-soft text-accent" : "border-line bg-surface text-muted"
                  }`}
                >
                  <FeelBars value={f.value} className="h-[11px]" />
                  {f.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="anim-rise mt-7" style={{ animationDelay: "180ms" }}>
          <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Notes {comments.length > 0 && <span className="text-faint">· {comments.length}</span>}
          </h2>
          <div className="space-y-2.5">
            {comments.map((c) => (
              <div key={c.id} className="group rounded-2xl bg-surface px-4 py-3.5">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[12px] font-medium text-faint">{timeLabel(c.createdAt)}</span>
                  <button aria-label="Delete note" onClick={() => deleteComment(c.id)} className="p-1 text-faint active:text-accent">
                    <Trash className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{c.text}</p>
              </div>
            ))}
            <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 pl-4 focus-within:border-accent">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={Math.min(5, Math.max(1, draft.split("\n").length))}
                placeholder="Splits, weights, how the body felt…"
                className="max-h-40 flex-1 resize-none bg-transparent py-2 leading-snug outline-none placeholder:text-faint"
              />
              <button
                aria-label="Add note"
                onClick={send}
                disabled={!draft.trim()}
                className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-ink transition active:scale-90 disabled:bg-surface-2 disabled:text-faint"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>
      </div>

      <footer className="pb-safe border-t border-line bg-bg/90 px-4 pt-3 backdrop-blur">
        {s.completed ? (
          <PrimaryButton tone="done" onClick={() => updateSession(id, { completed: false })}>
            <Check className="h-5 w-5" /> Completed
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => updateSession(id, { completed: true })}>Complete Session</PrimaryButton>
        )}
      </footer>
    </div>
  );
}

function MenuItem({
  icon,
  children,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 border-b border-line px-4 py-3.5 text-left text-[15px] font-medium last:border-0 active:bg-surface ${
        danger ? "text-[#ff8a70]" : "text-ink"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
