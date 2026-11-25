import React, { useState, useEffect, useCallback } from "react";
import { CheckCircle, XCircle, Info, X } from "lucide-react";

interface ToastItem {
  id: number;
  message: string;
  type: "default" | "success" | "error" | "info";
  duration: number;
}

interface ToastOptions {
  duration?: number;
  description?: string;
}

// Module-level singleton — no React dependency
let _id = 0;
let _items: ToastItem[] = [];
const _listeners = new Set<() => void>();

function _notify() {
  _listeners.forEach((fn) => fn());
}

function _add(message: string, type: ToastItem["type"], opts: ToastOptions = {}) {
  const id = ++_id;
  const duration = opts.duration ?? 3000;
  _items = [..._items, { id, message, type, duration }];
  _notify();
  if (duration > 0) {
    setTimeout(() => {
      _items = _items.filter((t) => t.id !== id);
      _notify();
    }, duration);
  }
  return id;
}

export const toast = Object.assign(
  (message: string, opts?: ToastOptions) => _add(message, "default", opts),
  {
    success: (message: string, opts?: ToastOptions) => _add(message, "success", opts),
    error:   (message: string, opts?: ToastOptions) => _add(message, "error",   opts),
    info:    (message: string, opts?: ToastOptions) => _add(message, "info",    opts),
  }
);

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const sync = () => setItems([..._items]);
    _listeners.add(sync);
    return () => { _listeners.delete(sync); };
  }, []);

  const dismiss = useCallback((id: number) => {
    _items = _items.filter((t) => t.id !== id);
    _notify();
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {items.map((item) => (
        <div
          key={item.id}
          className="pointer-events-auto flex items-start gap-3 min-w-[280px] max-w-[380px] rounded-xl border border-border bg-background shadow-lg px-4 py-3 text-sm"
        >
          {item.type === "success" && <CheckCircle size={16} className="mt-0.5 shrink-0 text-green-500" />}
          {item.type === "error"   && <XCircle     size={16} className="mt-0.5 shrink-0 text-red-500"   />}
          {item.type === "info"    && <Info        size={16} className="mt-0.5 shrink-0 text-blue-500"  />}
          {item.type === "default" && <Info        size={16} className="mt-0.5 shrink-0 text-muted-foreground" />}
          <span className="flex-1 text-foreground leading-snug">{item.message}</span>
          <button
            onClick={() => dismiss(item.id)}
            className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
