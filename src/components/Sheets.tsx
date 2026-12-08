"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useRef, useState } from "react";
import { addSession, clearAll, copySession, db, exportBackup, importSessions, restoreBackup, updateSession } from "@/lib/db";
import { parseFitr } from "@/lib/parseFitr";
import { samplePlan } from "@/lib/sample";
import { Download, Spark, Trash, Upload } from "./icons";
import { Field, PrimaryButton, Sheet, inputCls } from "./ui";

export function SessionFormSheet({
  id,
  date,
  onClose,
  onSaved,
}: {
  id?: string;
  date: string;
  onClose: () => void;
  onSaved: (id: string, date: string) => void;
}) {
  const existing = useLiveQuery(() => (id ? db.sessions.get(id) : undefined), [id]);
  const [form, setForm] = useState<{ date: string; title: string; workout: string } | null>(id ? null : { date, title: "", workout: "" });
  if (id && existing && !form) setForm({ date: existing.date, title: existing.title, workout: existing.workout });

  const save = async () => {
    if (!form || !form.title.trim()) return;
    const data = { ...form, title: form.title.trim() };
    if (id) {
      await updateSession(id, data);
      onSaved(id, data.date);
    } else {
      onSaved(await addSession(data), data.date);
    }
  };

  return (
    <Sheet title={id ? "Edit session" : "New session"} onClose={onClose}>
      {form && (
        <>
          <Field label="Date">
            <input type="date" value={form.date} onChange={(e) => e.target.value && setForm({ ...form, date: e.target.value })} className={`${inputCls} [color-scheme:dark]`} />
          </Field>
          <Field label="Title">
            <input
              value={form.title}
              autoFocus={!id}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Threshold Run, Upper, WOD"
              className={inputCls}
            />
          </Field>
          <Field label="Workout">
            <textarea
              value={form.workout}
              onChange={(e) => setForm({ ...form, workout: e.target.value })}
              rows={9}
              placeholder={"2km Run @EASY\n10x1min @Power - 1min @EASY\n2km Run @EASY"}
              className={`${inputCls} resize-none leading-relaxed`}
            />
          </Field>
          <p className="-mt-2 mb-5 text-[13px] text-faint">Paste a whole block. Use @ for intensity, like @EASY or @24.</p>
          <PrimaryButton onClick={save} disabled={!form.title.trim()}>
            {id ? "Save changes" : "Add session"}
          </PrimaryButton>
        </>
      )}
    </Sheet>
  );
}

export function CopySheet({ id, date, onClose, onCopied }: { id: string; date: string; onClose: () => void; onCopied: (date: string) => void }) {
  const [target, setTarget] = useState(date);
  return (
    <Sheet title="Copy to date" onClose={onClose}>
      <p className="mb-4 text-[15px] text-muted">The title and workout are copied as a new planned session. Notes and ratings stay with the original.</p>
      <Field label="New date">
        <input type="date" value={target} onChange={(e) => e.target.value && setTarget(e.target.value)} className={`${inputCls} [color-scheme:dark]`} />
      </Field>
      <PrimaryButton
        onClick={async () => {
          await copySession(id, target);
          onCopied(target);
        }}
      >
        Copy session
      </PrimaryButton>
    </Sheet>
  );
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProfileSheet({ today, onClose, onToast }: { today: string; onClose: () => void; onToast: (msg: string) => void }) {
  const stats = useLiveQuery(async () => ({
    total: await db.sessions.count(),
    done: await db.sessions.filter((s) => s.completed).count(),
  }));
  const fitrInput = useRef<HTMLInputElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const run = async (fn: () => Promise<string>) => {
    setBusy(true);
    try {
      onToast(await fn());
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const onFitr = (file: File | undefined) =>
    file &&
    run(async () => {
      const parsed = parseFitr(await file.text());
      if (parsed.length === 0) throw new Error("No sessions found in that file");
      const { added, skipped } = await importSessions(parsed);
      return skipped ? `Imported ${added} sessions, skipped ${skipped} already there` : `Imported ${added} sessions`;
    });

  const onBackup = (file: File | undefined) =>
    file && run(async () => `Restored ${await restoreBackup(await file.text())} sessions`);

  return (
    <Sheet title="Your training" onClose={onClose}>
      <div className="mb-6 grid grid-cols-2 gap-2">
        <Stat label="Sessions" value={stats?.total ?? 0} />
        <Stat label="Completed" value={stats?.done ?? 0} accent />
      </div>

      <div className="space-y-2">
        <Row icon={<Upload className="h-5 w-5" />} title="Import FITR export" sub="The .md file with your training history" onClick={() => fitrInput.current?.click()} disabled={busy} />
        <Row
          icon={<Spark className="h-5 w-5" />}
          title="Load sample plan"
          sub="Two weeks of sessions from this week on"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const { added } = await importSessions(samplePlan(today));
              return added ? `Added ${added} sample sessions` : "Sample plan is already loaded";
            })
          }
        />
        <Row
          icon={<Download className="h-5 w-5" />}
          title="Export backup"
          sub="Save everything as a JSON file"
          disabled={busy}
          onClick={() =>
            run(async () => {
              download(`tempo-backup-${today}.json`, await exportBackup(), "application/json");
              return "Backup saved";
            })
          }
        />
        <Row icon={<Upload className="h-5 w-5" />} title="Restore backup" sub="Load a JSON backup file" onClick={() => backupInput.current?.click()} disabled={busy} />
      </div>

      <div className="mt-6 mb-2">
        <PrimaryButton
          tone="danger"
          disabled={busy}
          onClick={() => {
            if (!confirmClear) return setConfirmClear(true);
            setConfirmClear(false);
            run(async () => {
              await clearAll();
              return "All data deleted";
            });
          }}
        >
          <Trash className="h-5 w-5" /> {confirmClear ? "Tap again to delete everything" : "Delete all data"}
        </PrimaryButton>
      </div>
      <p className="mt-3 text-center text-[12px] text-faint">Your data is stored only on this device.</p>

      <input ref={fitrInput} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden onChange={(e) => { onFitr(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={backupInput} type="file" accept=".json,application/json" hidden onChange={(e) => { onBackup(e.target.files?.[0]); e.target.value = ""; }} />
    </Sheet>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-2xl bg-surface-2 px-4 py-3.5">
      <p className={`font-display text-[40px] font-black leading-none tabular-nums ${accent ? "text-done" : ""}`}>{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
    </div>
  );
}

function Row({ icon, title, sub, onClick, disabled }: { icon: React.ReactNode; title: string; sub: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} className="flex w-full items-center gap-4 rounded-2xl border border-line bg-surface-2 px-4 py-3.5 text-left transition active:scale-[0.98] disabled:opacity-50">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">{icon}</span>
      <span>
        <span className="block text-[16px] font-semibold">{title}</span>
        <span className="block text-[13px] text-muted">{sub}</span>
      </span>
    </button>
  );
}
