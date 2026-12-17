"use client";

import React from "react";
import { MessageCircle, UserPlus, FileText, BookOpen, Settings, UserCircle, Shield } from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";

type IconRailProps = {
  onOpenContacts?: () => void;
  onOpenSettings?: () => void;
  onOpenIdentity?: () => void;
  className?: string;
};

export default function IconRail({
  onOpenContacts,
  onOpenSettings,
  onOpenIdentity,
  className,
}: IconRailProps) {
  const { theme } = useTheme();
  const setActiveChat = useChatStore((s) => s.setActiveChat);
  const activeChatId = useChatStore((s) => s.activeChatId);
  const guideActive = useChatStore((s) => s.guideActive);
  const setGuideActive = useChatStore((s) => s.setGuideActive);
  const chats = useChatStore((s) => s.chats);
  const privateNotesId = chats.find((c) => c.alias === "Private Notes")?.id ?? null;

  const notesActive =
    (activeChatId === privateNotesId && privateNotesId !== null) || activeChatId === "private-notes";

  const railWidth = theme === "light" ? "w-[60px]" : "w-16";
  const railBg = theme === "light" ? "bg-[var(--rail)]" : "bg-[var(--rail)]";
  const railBorder = theme === "light" ? "border-[var(--rail-border)]" : "border-[var(--border)]";

  const itemClass = (active: boolean) => {
    const base = "flex h-10 w-10 items-center justify-center rounded-xl transition-colors";
    if (theme === "light") {
      return `${base} ${
        active
          ? "bg-[var(--light-rail-active-bg)] text-[var(--light-rail-active-text)] border border-[var(--light-rail-active-border)]"
          : "text-slate-500 hover:text-[var(--light-accent)] hover:bg-slate-100"
      }`;
    }
    return `${base} ${
      active
        ? "bg-[var(--accent-tint)] text-[var(--accent)]"
        : "text-slate-500 hover:text-[var(--accent)] hover:bg-white/5"
    }`;
  };

  return (
    <nav
      className={`${railWidth} shrink-0 flex flex-col items-center py-3 h-full border-r ${railBorder} ${railBg} ${className || ""}`}
      aria-label="Main navigation"
      style={{ width: theme === "light" ? "60px" : "64px" }}
    >
      {/* Top Brand Shield Button - resets to Chats standby */}
      <div className="flex items-center justify-center p-2 my-4">
        <button
          type="button"
          aria-label="UQZERA Home"
          onClick={() => {
            setActiveChat(null);
            setGuideActive(false);
          }}
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
            theme === "light"
              ? "text-slate-500 hover:text-[var(--light-accent)] hover:bg-slate-100"
              : "text-slate-500 hover:text-[var(--accent)] hover:bg-white/5"
          }`}
        >
          <Shield className="h-6 w-6" strokeWidth={2} />
        </button>
      </div>

      {/* Primary Nav Icons */}
      <div className="flex flex-col items-center gap-1 py-3 w-full">
        {/* Chats */}
        <button
          type="button"
          aria-label="Chats"
          aria-current={!guideActive && !notesActive && activeChatId === null ? "page" : undefined}
          onClick={() => {
            setActiveChat(null);
            setGuideActive(false);
          }}
          className={itemClass(!guideActive && !notesActive && activeChatId === null)}
        >
          <MessageCircle className="h-5 w-5" strokeWidth={2} />
        </button>

        {/* Add Contact */}
        <button
          type="button"
          aria-label="Add Contact"
          aria-current={false}
          onClick={onOpenContacts}
          className={itemClass(false)}
        >
          <UserPlus className="h-5 w-5" strokeWidth={2} />
        </button>

        {/* Private Notes */}
        <button
          type="button"
          aria-label="Private Notes"
          aria-current={!guideActive && notesActive ? "page" : undefined}
          onClick={() => {
            setActiveChat(privateNotesId ?? "private-notes");
            setGuideActive(false);
          }}
          className={itemClass(!guideActive && notesActive)}
        >
          <FileText className="h-5 w-5" strokeWidth={2} />
        </button>

        {/* Guide */}
        <button
          type="button"
          aria-label="Guide"
          aria-current={guideActive ? "page" : undefined}
          onClick={() => setGuideActive(true)}
          className={itemClass(guideActive)}
        >
          <BookOpen className="h-5 w-5" strokeWidth={2} />
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="mt-auto flex flex-col items-center gap-2 border-t border-[var(--border)] py-4 w-full">
        {/* Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
            theme === "light"
              ? "text-slate-500 hover:text-[var(--light-accent)] hover:bg-slate-100"
              : "text-slate-500 hover:text-[var(--accent)] hover:bg-white/5"
          }`}
        >
          <Settings className="h-5 w-5" strokeWidth={2} />
        </button>

        {/* Identity Avatar */}
        <button
          type="button"
          onClick={onOpenIdentity}
          aria-label="Profile"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--input)] text-xs font-medium text-slate-200 hover:text-[var(--accent)] transition-colors"
        >
          <UserCircle className="h-5 w-5" />
        </button>
      </div>
    </nav>
  );
}