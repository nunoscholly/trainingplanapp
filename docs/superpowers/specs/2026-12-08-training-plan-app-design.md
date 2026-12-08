# Training Plan App: Design

Date: 2026-12-08
Goal: a mobile-first training calendar, inspired by the FITR athlete app, polished enough to show to first potential users.

## Scope

In: calendar (week + month), sessions, how it felt, comments, complete, import of a FITR export file, sample plan, JSON backup export.
Out: login, sync between devices, habits, leaderboard, chat, coach side, PDF/Excel import.

## Screens

1. **Home (week view).** Header: month + year (tap opens month view), plus button top right, profile button. Week strip Mon to Sun with today highlighted, swipe to change week, dots per session (filled when completed). Below: session cards for the selected day (title, first lines of workout, done tick, feel).
2. **Month view.** Month grid with session dots, swipe between months and years, tap a day to go to that day in week view. "Today" shortcut.
3. **Session view.** Back button, title, date, workout text with generous spacing. "How did it feel" 0 to 3 selector. Comments list with timestamps and an input. Big "Complete Session" button (toggles to "Completed"). Menu: edit, copy to date, delete.
4. **Add / edit sheet.** Bottom sheet: date, title, workout text (multi-line, paste friendly).
5. **Profile sheet.** Import FITR export (.md), load sample plan, export backup (JSON), delete all data.

Empty state on first open: short welcome with three actions: import file, load sample plan, add a session.

Visual direction: dark theme, orange accent, large touch targets, safe-area aware, smooth sheet and swipe transitions. Own name and branding, no FITR logo.

## Data

Stored on the device in IndexedDB (Dexie).

- `Session`: id, date (YYYY-MM-DD), title, workout (text), feel (0-3 or null), completed (bool), order (int), createdAt, updatedAt.
- `Comment`: id, sessionId, text, createdAt.

## Import (FITR export markdown)

- `## YYYY-MM-DD (Day)` starts a day. `**Plan:** ... | Performance: n/3` gives the day rating.
- `### <title> (section)` starts a session; " (section)" is stripped.
- Text after `**Workout:**` up to `**Performance Note:**` or `Completed:` is the workout, kept verbatim (trimmed).
- Text after `**Performance Note:**` up to `Completed:` becomes the first comment (dated at the session date).
- `Completed: true|false` sets completed. Feel = day rating only when completed, otherwise null.
- Re-import skips sessions with the same date + title.
- Parser is a pure function, runs in the browser. Reference file: 413 days, 528 sessions.

## Sample plan

A small built-in plan (about 2 weeks of generic sessions: run intervals, strength, WOD, long run, rest) placed starting from the current week, so a new user sees a full calendar right away. Contains no personal notes.

## Tech

- Next.js (App Router, static export), TypeScript, Tailwind.
- Dexie for IndexedDB, all client side.
- Web app manifest + service worker for Add to Home Screen and offline use.
- Hosted on Vercel (public URL for the app code; user data never leaves the device).

## Testing

- Unit tests (Vitest) for the parser against the real export file (local only, not committed): 413 days, 528 sessions, spot checks on titles, notes, completed flags.
- Unit tests for date helpers (week start Monday, month grid).
- Manual check at iPhone viewport in the browser: add, edit, complete, comment, copy, month navigation, import.

## Privacy

The personal export file is never committed or bundled. Users import their own file on their device.
