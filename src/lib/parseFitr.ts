export type ParsedSession = {
  date: string;
  title: string;
  workout: string;
  note: string | null;
  completed: boolean;
  feel: number | null;
  order: number;
};

const DAY_RE = /^## (\d{4}-\d{2}-\d{2})\b/;
const RATING_RE = /Performance:\s*(\d)\s*\/\s*3/;
const SECTION_RE = /^### (.*?)(?:\s*\((section|challenge)\))?\s*$/;

function cleanTitle(raw: string, kind?: string) {
  const t = raw.trim();
  if (t && t !== "null") return t;
  return kind === "challenge" ? "Challenge" : "Session";
}

type Mode = "none" | "workout" | "note";

/** Parses a FITR export markdown file into flat sessions. Pure, runs anywhere. */
export function parseFitr(text: string): ParsedSession[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const sessions: ParsedSession[] = [];

  let date: string | null = null;
  let rating: number | null = null;
  let current: (ParsedSession & { workoutLines: string[]; noteLines: string[] }) | null = null;
  let mode: Mode = "none";
  let order = 0;

  const flush = () => {
    if (!current) return;
    const workout = current.workoutLines.join("\n").trim();
    const note = current.noteLines.join("\n").trim();
    sessions.push({
      date: current.date,
      title: current.title,
      workout,
      note: note || null,
      completed: current.completed,
      feel: current.completed ? rating : null,
      order: current.order,
    });
    current = null;
    mode = "none";
  };

  for (const line of lines) {
    const day = line.match(DAY_RE);
    if (day) {
      flush();
      date = day[1];
      rating = null;
      order = 0;
      continue;
    }
    if (!date) continue;

    if (line.startsWith("**Plan:**")) {
      const r = line.match(RATING_RE);
      rating = r ? Number(r[1]) : null;
      continue;
    }

    const section = line.match(SECTION_RE);
    if (section) {
      flush();
      current = {
        date,
        title: cleanTitle(section[1], section[2]),
        workout: "",
        note: null,
        completed: false,
        feel: null,
        order: order++,
        workoutLines: [],
        noteLines: [],
      };
      continue;
    }

    if (line.trim() === "---") {
      flush();
      continue;
    }
    if (!current) continue;

    if (line.startsWith("**Workout:**")) {
      mode = "workout";
      const rest = line.slice("**Workout:**".length).trim();
      if (rest) current.workoutLines.push(rest);
      continue;
    }
    if (line.startsWith("**Performance Note:**")) {
      mode = "note";
      const rest = line.slice("**Performance Note:**".length).trim();
      if (rest) current.noteLines.push(rest);
      continue;
    }
    const done = line.match(/^Completed:\s*(true|false)\s*$/);
    if (done) {
      current.completed = done[1] === "true";
      mode = "none";
      continue;
    }

    if (mode === "workout") current.workoutLines.push(line);
    else if (mode === "note") current.noteLines.push(line);
  }
  flush();
  return sessions;
}
