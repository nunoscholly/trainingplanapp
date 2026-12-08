import { Fragment } from "react";

/** Renders workout text line by line, highlighting @intensity tags like @EASY or @24. */
export function WorkoutText({ text, preview = false }: { text: string; preview?: boolean }) {
  if (!text.trim()) return <p className="text-muted italic">No workout details.</p>;

  if (preview) {
    const lines = text.split("\n").filter((l) => l.trim()).slice(0, 3);
    return (
      <div className="space-y-0.5 text-[15px] leading-snug text-muted">
        {lines.map((l, i) => (
          <p key={i} className="truncate">{l}</p>
        ))}
      </div>
    );
  }

  return (
    <div className="text-[17px] leading-[1.55] text-ink">
      {text.split("\n").map((line, i) =>
        line.trim() === "" ? (
          <div key={i} className="h-4" />
        ) : (
          <p key={i} className="break-words">
            {line.split(/(@[^\s,)]+)/g).map((part, j) =>
              part.startsWith("@") && part.length > 1 ? (
                <span key={j} className="mx-0.5 rounded-md bg-accent-soft px-1.5 py-[1px] text-[0.88em] font-semibold text-accent">
                  {part.slice(1)}
                </span>
              ) : (
                <Fragment key={j}>{part}</Fragment>
              ),
            )}
          </p>
        ),
      )}
    </div>
  );
}
