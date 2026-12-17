"use client";

import React, { useState } from "react";
import { Shield, Copy, Clock, Check, X, MoreVertical } from "lucide-react";
import { useSettingsStore } from "../store/useSettingsStore";
import { useChatStore } from "../store/useChatStore";

interface ChatHeaderProps {
  chat: {
    id: string;
    alias: string;
    recipientPubKey: string;
  } | null;
  onBack?: () => void;
  onOpenVerifyKey?: () => void;
  onOpenSettings?: () => void;
  isMobile?: boolean;
}

const TTL_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Off" },
  { value: 300, label: "5 min" },
  { value: 3600, label: "1 hour" },
  { value: 86400, label: "1 day" },
  { value: 604800, label: "1 week" },
];

export function ChatHeader({
  chat,
  onBack,
  onOpenVerifyKey,
  onOpenSettings,
  isMobile = false,
}: ChatHeaderProps) {
  const { theme, density } = useSettingsStore();
  const { ephemeralTtl, setEphemeralTtl } = useChatStore();

  const [ttlOpen, setTtlOpen] = useState(false);
  const [shareIdOpen, setShareIdOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const isLight = theme === "light";
  const bgPrimary = isLight ? "bg-white" : "bg-[var(--canvas)]";
  const bgPanel = isLight ? "bg-[var(--light-subtle-surface)]" : "bg-[var(--surface)]";
  const borderColor = isLight ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const textPrimary = isLight ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  const textSecondary = isLight ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  const textMuted = isLight ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = isLight ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = isLight ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const hoverBg = isLight ? "hover:bg-slate-50" : "hover:bg-white/5";

  const formatTTL = (ttl: number) => {
    if (ttl === 0) return "Off";
    if (ttl < 60) return `${ttl}s`;
    if (ttl < 3600) return `${ttl / 60}min`;
    if (ttl < 86400) return `${ttl / 3600}h`;
    return `${ttl / 86400}d`;
  };

  const handleCopyShareId = async () => {
    if (!chat) return;
    const publicID = `uqz1.${[...Array.from({ length: 32 }, () => Math.floor(Math.random() * 256))]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")}`;
    try {
      await navigator.clipboard.writeText(publicID);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const headerHeight = density === "compact" ? "h-12" : "h-16";
  const contentPadding = density === "compact" ? "px-3" : "px-4";
  const gap = density === "compact" ? "gap-2" : "gap-3";
  const textSize = density === "compact" ? "text-sm" : "text-base";
  const iconSize = density === "compact" ? "h-4 w-4" : "h-5 w-5";

  return (
    <header
      className={`flex items-center ${gap} ${headerHeight} ${bgPrimary} border-b ${borderColor} sticky top-0 z-10 ${contentPadding}`}
      role="banner"
    >
      {isMobile && onBack && (
        <button
          onClick={onBack}
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${textMuted} ${hoverBg} transition-colors flex-shrink-0`}
          aria-label="Back"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>
      )}

      <div className="flex items-center gap-3 flex-shrink-0">
        <div className={`h-9 w-9 rounded-full flex items-center justify-center border border-[var(--accent)] ${bgPanel} ${accent} flex-shrink-0`}>
          <span className="font-semibold">{chat?.alias[0]?.toUpperCase() || "U"}</span>
        </div>
        <div className="min-w-0">
          <h1 className={`font-medium ${textPrimary} truncate ${textSize}`}>{chat?.alias || "Unknown"}</h1>
          <p className={`font-mono text-xs ${accent} truncate`}>E2EE Active</p>
        </div>
      </div>

      <div className="flex-1 min-w-0" />

      {!isMobile && (
        <>
          <div className="relative flex items-center gap-1">
            <button
              onClick={() => setShareIdOpen(!shareIdOpen)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded ${textMuted} ${hoverBg} transition-colors`}
              aria-label="Share ID"
            >
              <Shield className={`h-3.5 w-3.5 ${iconSize} strokeWidth={2}`} />
              <span className={`font-mono text-xs ${textSecondary}`}>
                {`uqz1.${[...Array.from({ length: 8 }, () => Math.floor(Math.random() * 256))]
                  .map((byte) => byte.toString(16).padStart(2, "0"))
                  .join("")}...`}
              </span>
            </button>
            {shareIdOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-20 w-56 rounded-lg border ${borderColor} ${bgPanel} shadow-lg py-1 animate-fade-in">
                <button
                  onClick={handleCopyShareId}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm ${textPrimary} ${hoverBg}`}
                >
                  <Copy className="h-4 w-4" />
                  <span>{copied ? "Copied!" : "Copy Share ID"}</span>
                </button>
                <button
                  onClick={() => setShareIdOpen(false)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm ${textMuted} ${hoverBg}`}
                >
                  <X className="h-4 w-4" />
                  Close
                </button>
              </div>
            )}
          </div>

          <div className="relative flex items-center gap-1">
            <button
              onClick={() => setTtlOpen(!ttlOpen)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded ${textMuted} ${hoverBg} transition-colors`}
              aria-label="TTL Settings"
            >
              <Clock className={`h-3.5 w-3.5 ${iconSize} strokeWidth={2}`} />
              <span className={`font-mono text-xs ${textSecondary}`}>
                TTL: {formatTTL(ephemeralTtl)}
              </span>
            </button>
            {ttlOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-20 w-40 rounded-lg border ${borderColor} ${bgPanel} shadow-lg py-1 animate-fade-in">
                {TTL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setEphemeralTtl(opt.value);
                      setTtlOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm ${textPrimary} ${hoverBg} ${
                      ephemeralTtl === opt.value ? accentBg : ""
                    }`}
                  >
                    <span>{opt.label}</span>
                    {ephemeralTtl === opt.value && <Check className="h-4 w-4 {accent}" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {onOpenVerifyKey && (
            <button
              onClick={onOpenVerifyKey}
              className={`flex items-center gap-1.5 px-2 py-1 rounded ${textMuted} ${hoverBg} transition-colors`}
              aria-label="Verify Key"
            >
              <Shield className={`h-3.5 w-3.5 ${iconSize} strokeWidth={2}`} />
              <span className={`font-mono text-xs ${textSecondary}`}>Verify Key</span>
            </button>
          )}

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${textMuted} ${hoverBg} transition-colors`}
              aria-label="Settings"
            >
              <MoreVertical className={`h-5 w-5 ${iconSize} strokeWidth={2}`} />
            </button>
          )}
        </>
      )}
    </header>
  );
}

export default ChatHeader;