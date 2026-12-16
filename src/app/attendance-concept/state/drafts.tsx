// Auto-saved drafts for long Attendance forms (the issue review page, Create Shift Template). A draft is saved to this
// browser's localStorage shortly after each change, restored when the form opens again (after navigating away or a
// refresh), and removed only when the form is completed or the user discards it. Short pop-ups do not use drafts.
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { TEXT } from "../ui/kit";

export type SaveStatus = "idle" | "saving" | "saved" | "error";
type Stored<T> = { value: T; savedAt: string };

const PREFIX = "notchhr-attendance-draft:";
const DELAY = 500;

export function readDraft<T>(key: string): Stored<T> | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as Stored<T>) : null;
  } catch { return null; }
}
export function hasDraft(key: string) { return readDraft(key) !== null; }
export function removeDraft(key: string) { try { localStorage.removeItem(PREFIX + key); } catch { /* storage blocked */ } }

/**
 * `initial` is used when no draft is saved. `isEmpty` tells the hook when the form holds nothing worth keeping, so an
 * untouched form does not leave a draft behind. Returns the value, its setter, the save status, when the draft was
 * restored (null for a fresh form) and `discard`, which removes the draft and returns the form to `initial`.
 */
export function useDraft<T>(key: string, initial: () => T, isEmpty: (value: T) => boolean) {
  const [restored] = useState(() => readDraft<T>(key));
  const [value, setValueState] = useState<T>(() => restored?.value ?? initial());
  const [status, setStatus] = useState<SaveStatus>(restored ? "saved" : "idle");
  const [savedAt, setSavedAt] = useState<string | null>(restored?.savedAt ?? null);
  const timer = useRef<number | null>(null);
  const latest = useRef(value);
  const dirty = useRef(false);
  const emptyRef = useRef(isEmpty);
  emptyRef.current = isEmpty;

  const write = useCallback(() => {
    timer.current = null;
    if (!dirty.current) return;
    dirty.current = false;
    try {
      if (emptyRef.current(latest.current)) { localStorage.removeItem(PREFIX + key); setStatus("idle"); setSavedAt(null); return; }
      const at = new Date().toISOString();
      localStorage.setItem(PREFIX + key, JSON.stringify({ value: latest.current, savedAt: at }));
      setStatus("saved"); setSavedAt(at);
    } catch { setStatus("error"); }
  }, [key]);

  const setValue = useCallback((next: T | ((current: T) => T)) => {
    setValueState(current => {
      const resolved = typeof next === "function" ? (next as (current: T) => T)(current) : next;
      latest.current = resolved;
      return resolved;
    });
    dirty.current = true;
    setStatus("saving");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(write, DELAY);
  }, [write]);

  // Leaving the page (navigation or closing the tab) saves straight away.
  useEffect(() => {
    const flush = () => { if (timer.current !== null) { window.clearTimeout(timer.current); write(); } };
    window.addEventListener("beforeunload", flush);
    return () => { window.removeEventListener("beforeunload", flush); flush(); };
  }, [write]);

  /** Removes the draft (after the form is completed, or when discarding) and resets the form. */
  const clear = useCallback((reset = true) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null; dirty.current = false;
    removeDraft(key);
    if (reset) { const fresh = initial(); latest.current = fresh; setValueState(fresh); }
    setStatus("idle"); setSavedAt(null);
  }, [key, initial]);

  /** Marks a retry after an error. */
  const retry = useCallback(() => { dirty.current = true; write(); }, [write]);

  return { value, setValue, status, savedAt, restoredAt: restored?.savedAt ?? null, clear, retry };
}

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "Saving…", "Saved" (with the time) or "Unable to save" with Retry. Announced to screen readers. */
export function SaveIndicator({ status, savedAt, onRetry }: { status: SaveStatus; savedAt: string | null; onRetry?: () => void }) {
  return (
    <span className="inline-flex min-h-6 items-center gap-1.5 text-[11px] font-medium" style={{ color: status === "error" ? "var(--destructive)" : TEXT }} role="status" aria-live="polite" data-save-status={status}>
      {status === "saving" && <><Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Saving…</>}
      {status === "saved" && <><Check className="size-3.5" aria-hidden="true" /> Saved{savedAt ? ` · draft ${time(savedAt)}` : ""}</>}
      {status === "error" && <><AlertCircle className="size-3.5" aria-hidden="true" /> Unable to save{onRetry && <button type="button" className="ml-1 underline" onClick={onRetry}>Retry</button>}</>}
      {status === "idle" && <span className="opacity-80">Changes save automatically</span>}
    </span>
  );
}
