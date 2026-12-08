"use client";

import { useEffect, useRef, type ReactNode, type TouchEvent } from "react";

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Close" className="anim-fade absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="anim-sheet pb-safe relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] border-t border-line bg-surface px-5 pt-3">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-faint" />
        <h2 className="font-display mb-5 text-[28px] font-extrabold uppercase leading-none tracking-wide">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function IconButton({
  label,
  onClick,
  children,
  tone = "ghost",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  tone?: "ghost" | "accent";
}) {
  const styles =
    tone === "accent"
      ? "bg-accent text-accent-ink shadow-[0_6px_24px_-6px_var(--accent)]"
      : "border border-line bg-surface text-accent";
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition active:scale-90 ${styles}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-2xl border border-line bg-surface-2 px-4 py-3 text-ink outline-none placeholder:text-faint focus:border-accent";

export function PrimaryButton({
  children,
  onClick,
  disabled,
  tone = "accent",
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: "accent" | "done" | "plain" | "danger";
}) {
  const styles = {
    accent: "bg-accent text-accent-ink",
    done: "bg-done text-[#141a05]",
    plain: "bg-surface-2 text-ink border border-line",
    danger: "bg-[#3a1712] text-[#ff8a70] border border-[#5a2219]",
  }[tone];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-[17px] font-semibold transition active:scale-[0.98] disabled:opacity-40 ${styles}`}
    >
      {children}
    </button>
  );
}

/** Horizontal swipe detection for week and month paging. */
export function useSwipe(onLeft: () => void, onRight: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0) onLeft();
      else onRight();
    },
  };
}

export const FEEL = [
  { value: 0, label: "Rough" },
  { value: 1, label: "Okay" },
  { value: 2, label: "Good" },
  { value: 3, label: "Strong" },
] as const;

export function FeelBars({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[2px] ${className}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${i < value ? "bg-current" : "bg-current opacity-25"}`}
          style={{ height: 5 + i * 3 }}
        />
      ))}
    </span>
  );
}
