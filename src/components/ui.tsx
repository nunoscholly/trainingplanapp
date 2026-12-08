"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode, type TouchEvent } from "react";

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

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Photo-style horizontal pager for week and month paging. The page follows the finger,
 * the neighbouring page slides in, and a release snaps to whichever page is closer.
 * `children(offset)` renders the previous (-1), current (0) and next (1) page.
 */
export function SwipePager({
  pageKey,
  onPrev,
  onNext,
  children,
}: {
  pageKey: string;
  onPrev: () => void;
  onNext: () => void;
  children: (offset: -1 | 0 | 1) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; t: number; dx: number; axis: "x" | "y" | null } | null>(null);
  const busy = useRef(false);
  const swiped = useRef(false);
  const lastKey = useRef(pageKey);

  const move = (x: number, ms = 0) => {
    const el = track.current;
    if (!el) return;
    el.style.transition = ms && !reducedMotion() ? `transform ${ms}ms cubic-bezier(0.2, 0.9, 0.25, 1)` : "none";
    el.style.transform = x ? `translate3d(${x}px,0,0)` : "";
  };

  // Once the new page has rendered, put the track back in the middle before paint.
  useLayoutEffect(() => {
    const prev = lastKey.current;
    lastKey.current = pageKey;
    if (prev === pageKey) return;
    if (swiped.current) {
      swiped.current = false;
      move(0);
      return;
    }
    // Paged by a button: slide the new page in from the side it came from.
    const w = box.current?.offsetWidth ?? 0;
    if (!w || reducedMotion()) return;
    move(pageKey > prev ? w : -w);
    track.current?.getBoundingClientRect();
    move(0, 300);
  }, [pageKey]);

  const settle = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.axis !== "x") return;
    const w = box.current?.offsetWidth ?? 1;
    const fast = Math.abs(d.dx) > 30 && Math.abs(d.dx) / (Date.now() - d.t) > 0.4;
    if (Math.abs(d.dx) < w * 0.3 && !fast) {
      move(0, 250);
      return;
    }
    busy.current = true;
    move(d.dx < 0 ? -w : w, 260);
    setTimeout(
      () => {
        busy.current = false;
        swiped.current = true;
        if (d.dx < 0) onNext();
        else onPrev();
      },
      reducedMotion() ? 0 : 260,
    );
  };

  return (
    <div
      ref={box}
      className="relative touch-pan-y overflow-hidden"
      onTouchStart={(e: TouchEvent) => {
        if (busy.current) return;
        const t = e.touches[0];
        drag.current = { x: t.clientX, y: t.clientY, t: Date.now(), dx: 0, axis: null };
      }}
      onTouchMove={(e: TouchEvent) => {
        const d = drag.current;
        if (!d) return;
        const t = e.touches[0];
        const dx = t.clientX - d.x;
        const dy = t.clientY - d.y;
        if (!d.axis) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
        if (d.axis !== "x") return;
        d.dx = dx;
        move(dx);
      }}
      onTouchEnd={settle}
      onTouchCancel={settle}
    >
      <div ref={track} className="relative will-change-transform">
        <div inert className="absolute inset-y-0 right-full w-full">
          {children(-1)}
        </div>
        {children(0)}
        <div inert className="absolute inset-y-0 left-full w-full">
          {children(1)}
        </div>
      </div>
    </div>
  );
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
