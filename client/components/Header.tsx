"use client";

import { motion } from "framer-motion";
import { useChatStore } from "../store/useChatStore";
import { useSettingsStore } from "../store/useSettingsStore";

const STATUS_META: Record<
  string,
  { label: string; color: string; icon: string }
> = {
  connected: { label: "Secure", color: "bg-accent", icon: "lock" },
  connecting: { label: "Connecting", color: "bg-warning", icon: "sync" },
  disconnected: { label: "Offline", color: "bg-text-secondary", icon: "cloud_off" },
  error: { label: "Error", color: "bg-error", icon: "warning" },
};

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const relayStatus = useChatStore((s) => s.relayStatus);
  const { theme, density } = useSettingsStore();
  const meta = STATUS_META[relayStatus] || STATUS_META.disconnected;

  const isLight = theme === "light";
  const bgPrimary = isLight ? "bg-white/80" : "bg-[var(--canvas)]/80";
  const borderColor = isLight ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const textSecondary = isLight ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  const accent = isLight ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const surface = isLight ? "bg-[var(--light-subtle-surface)]" : "bg-[var(--surface)]";
  const hoverSurface = isLight ? "hover:bg-slate-100" : "hover:bg-white/5";

  const headerHeight = density === "compact" ? "py-2" : "py-3";
  const paddingX = density === "compact" ? "px-3" : "px-4";

  return (
    <header className={`flex items-center justify-between ${borderColor} ${bgPrimary} ${paddingX} ${headerHeight} backdrop-blur-md sticky top-0 z-10`}>
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className={`md:hidden flex items-center gap-1.5 rounded-lg border ${borderColor} px-3 py-1.5 text-xs ${textSecondary} ${hoverSurface} transition`}
          >
            <span className="material-symbols-outlined text-sm">menu</span>
            Menu
          </button>
        )}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`flex items-center gap-2.5 px-3 py-1 rounded-full border ${borderColor} ${surface} cursor-pointer`}
        >
          <div className="relative flex items-center justify-center">
            <span className={`h-2.5 w-2.5 rounded-full ${meta.color} animate-pulse`} />
            <span className="absolute -inset-1 rounded-full border border-accent/20 animate-ping" />
          </div>
          <span className={`font-label-code-md tracking-[0.08em] ${textSecondary} uppercase`}>
            {meta.label}
          </span>
        </motion.div>
      </div>
      <div className="flex items-center gap-2">
        <button className={`grid h-9 w-9 place-items-center rounded-xl ${textSecondary} ${hoverSurface} ${accent} transition`}>
          <span className="material-symbols-outlined text-lg">shield</span>
        </button>
      </div>
    </header>
  );
}