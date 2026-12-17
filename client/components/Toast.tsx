"use client";

import { useEffect } from "react";

export interface ToastProps {
  id: string;
  message: string;
  type?: "success" | "info" | "warning" | "error";
  onDismiss: (_id: string) => void;
  duration?: number;
}

export function Toast({
  id,
  message,
  type = "info",
  onDismiss,
  duration = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!duration) return;
    const timer = setTimeout(() => {
      onDismiss(id);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onDismiss]);

  const borderColors = {
    success: "border-emerald-500/30 bg-emerald-950/80 text-emerald-200",
    info: "border-zinc-700 bg-zinc-900/90 text-zinc-200",
    warning: "border-amber-500/30 bg-amber-950/80 text-amber-200",
    error: "border-rose-500/30 bg-rose-950/80 text-rose-200",
  };

  const icons = {
    success: "check_circle",
    info: "info",
    warning: "warning",
    error: "error",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-3 ${
        borderColors[type] || borderColors.info
      }`}
    >
      <span className="material-symbols-outlined text-lg">
        {icons[type] || "info"}
      </span>
      <p className="flex-1 text-sm font-medium leading-tight">{message}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Dismiss toast"
        className="grid h-7 w-7 place-items-center rounded-lg hover:bg-white/10 transition"
      >
        <span className="material-symbols-outlined text-sm">close</span>
      </button>
    </div>
  );
}
