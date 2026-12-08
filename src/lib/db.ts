import Dexie, { type EntityTable } from "dexie";
import type { ParsedSession } from "./parseFitr";

export type Session = {
  id: string;
  date: string;
  title: string;
  workout: string;
  feel: number | null;
  completed: boolean;
  order: number;
  createdAt: number;
  updatedAt: number;
};

export type Comment = {
  id: string;
  sessionId: string;
  text: string;
  createdAt: number;
};

export type SessionDraft = Pick<Session, "date" | "title" | "workout">;

class TrainingDB extends Dexie {
  sessions!: EntityTable<Session, "id">;
  comments!: EntityTable<Comment, "id">;
  constructor() {
    super("training-plan");
    this.version(1).stores({
      sessions: "id, date, [date+order]",
      comments: "id, sessionId, createdAt",
    });
  }
}

export const db = new TrainingDB();

const uid = () => crypto.randomUUID();

async function nextOrder(date: string) {
  return db.sessions.where("date").equals(date).count();
}

export async function addSession(draft: SessionDraft): Promise<string> {
  const now = Date.now();
  const id = uid();
  await db.sessions.add({
    ...draft,
    id,
    feel: null,
    completed: false,
    order: await nextOrder(draft.date),
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function updateSession(id: string, patch: Partial<Omit<Session, "id">>) {
  const current = await db.sessions.get(id);
  if (!current) return;
  if (patch.date && patch.date !== current.date) patch.order = await nextOrder(patch.date);
  await db.sessions.update(id, { ...patch, updatedAt: Date.now() });
}

export async function deleteSession(id: string) {
  await db.transaction("rw", db.sessions, db.comments, async () => {
    await db.comments.where("sessionId").equals(id).delete();
    await db.sessions.delete(id);
  });
}

/** Copies the plan part of a session (title + workout) to another date. */
export async function copySession(id: string, date: string): Promise<string | undefined> {
  const s = await db.sessions.get(id);
  if (!s) return;
  return addSession({ date, title: s.title, workout: s.workout });
}

export async function addComment(sessionId: string, text: string) {
  await db.comments.add({ id: uid(), sessionId, text, createdAt: Date.now() });
}

export async function deleteComment(id: string) {
  await db.comments.delete(id);
}

/** Imports parsed sessions, skipping any with the same date + title. Returns counts. */
export async function importSessions(parsed: ParsedSession[]) {
  let added = 0;
  let skipped = 0;
  await db.transaction("rw", db.sessions, db.comments, async () => {
    const existing = new Set((await db.sessions.toArray()).map((s) => `${s.date}|${s.title}`));
    const counts = new Map<string, number>();
    for (const s of await db.sessions.toArray()) counts.set(s.date, (counts.get(s.date) ?? 0) + 1);

    for (const p of parsed) {
      const key = `${p.date}|${p.title}`;
      if (existing.has(key)) {
        skipped++;
        continue;
      }
      existing.add(key);
      const order = counts.get(p.date) ?? 0;
      counts.set(p.date, order + 1);
      const at = new Date(`${p.date}T20:00:00`).getTime();
      const id = uid();
      await db.sessions.add({
        id,
        date: p.date,
        title: p.title,
        workout: p.workout,
        feel: p.feel,
        completed: p.completed,
        order,
        createdAt: at,
        updatedAt: at,
      });
      if (p.note) await db.comments.add({ id: uid(), sessionId: id, text: p.note, createdAt: at });
      added++;
    }
  });
  return { added, skipped };
}

export async function exportBackup(): Promise<string> {
  const [sessions, comments] = await Promise.all([db.sessions.toArray(), db.comments.toArray()]);
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), sessions, comments }, null, 2);
}

export async function restoreBackup(json: string) {
  const data = JSON.parse(json) as { sessions?: Session[]; comments?: Comment[] };
  if (!Array.isArray(data.sessions)) throw new Error("Not a backup file");
  await db.transaction("rw", db.sessions, db.comments, async () => {
    await db.sessions.bulkPut(data.sessions!);
    await db.comments.bulkPut(data.comments ?? []);
  });
  return data.sessions.length;
}

export async function clearAll() {
  await db.transaction("rw", db.sessions, db.comments, async () => {
    await db.sessions.clear();
    await db.comments.clear();
  });
}
