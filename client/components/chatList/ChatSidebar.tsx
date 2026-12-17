"use client";

import React, { useMemo } from "react";
import { Search, ShieldCheck, MessageCircle, BookOpen, UserPlus, ArrowLeft, Plus, Settings } from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";

interface ChatSidebarProps {
  onOpenChat: () => void;
  onOpenGuide: () => void;
}

function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function ChatSidebar({ onOpenChat, onOpenGuide }: ChatSidebarProps) {
  const { theme } = useTheme();
  const {
    chats,
    activeChatId,
    pendingRequests,
    setActiveChat,
    setGuideActive,
    guideActive,
    searchQuery,
    setSearchQuery,
    dismissPendingRequest,
  } = useChatStore();

  const privateNotesId = useMemo(
    () => chats.find((c) => c.alias === "Private Notes")?.id ?? "private-notes",
    [chats]
  );

  const isNotesActive = activeChatId === privateNotesId;
  const regularChats = useMemo(
    () => chats.filter((c) => c.kind !== "notes"),
    [chats]
  );

  const filteredChats = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) return regularChats;
    return regularChats.filter(
      (chat) =>
        chat.alias.toLowerCase().includes(needle) ||
        chat.recipientPubKey.toLowerCase().includes(needle)
    );
  }, [regularChats, searchQuery]);

  const sidebarWidth = theme === "light" ? "w-[320px]" : "w-[310px]";
  const sidebarBg = theme === "light" ? "bg-[var(--sidebar)]" : "bg-[var(--sidebar)]";
  const sidebarBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  const inputBg = theme === "light" ? "bg-[var(--input)]" : "bg-[var(--input)]";
  const inputBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  // eslint-disable-next-line no-unused-vars
  const textPrimary = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  // eslint-disable-next-line no-unused-vars
  const textSecondary = theme === "light" ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  // eslint-disable-next-line no-unused-vars
  const textMuted = theme === "light" ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = theme === "light" ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const hoverBg = theme === "light" ? "hover:bg-slate-50" : "hover:bg-white/5";
  const activeBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";

  const showStandby = activeChatId === null && !guideActive;

  if (isNotesActive) {
    return null;
  }

  return (
    <aside
      aria-label="Chats sidebar"
      className={`hidden h-full min-h-0 ${sidebarWidth} shrink-0 flex-col overflow-hidden ${sidebarBorder} ${sidebarBg} md:flex`}
      style={{ width: theme === "light" ? "320px" : "310px" }}
    >
      <div className="px-4 pt-4 pb-3 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-auto">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={accent}
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight {textPrimary}" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
            UQZERA
          </span>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${accentBg} ${accent}`}>
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
          </span>
          P2P Relay
        </span>
      </div>

      {pendingRequests.length > 0 && (
        <div className="px-4 pb-2">
          {pendingRequests.map((req) => (
            <div
              key={req.senderEncryptionPubKey}
              className="mb-2 rounded-lg border border-[var(--border)] bg-[var(--elevated)] p-3"
            >
              <p className="text-xs {textSecondary}">
                New chat request from {req.senderEncryptionPubKey.substring(0, 8)}...
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    // Accept logic would go here
                  }}
                  className="rounded bg-[var(--accent)] px-2 py-1 text-xs text-white"
                >
                  Accept
                </button>
                <button
                  onClick={() => dismissPendingRequest(req.senderEncryptionPubKey)}
                  className="rounded border border-[var(--border)] px-2 py-1 text-xs {textSecondary}"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="px-4 pb-3 shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 {textMuted}" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search or start new chat"
            aria-label="Search or start new chat"
            className={`w-full pl-10 pr-4 py-2 rounded-lg border ${inputBorder} ${inputBg} text-sm {textPrimary} placeholder:{textMuted} outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]`}
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
        {showStandby ? (
          <div className="flex min-h-[calc(100%-120px)] flex-col items-center justify-center px-6 py-8 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-tint)] {accent}">
              <MessageCircle className="h-8 w-8" strokeWidth={2} />
            </div>
            <h2 className="mb-2 text-lg font-semibold {textPrimary}">No active session</h2>
            <p className="mb-6 max-w-xs text-sm {textSecondary}">
              Select a thread to establish an E2EE channel.
            </p>
            <div className="flex flex-col gap-2 w-full max-w-xs">
              <button
                onClick={onOpenChat}
                className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--input)] px-4 py-2.5 text-sm font-medium {textPrimary} transition-colors hover:bg-[var(--elevated)]"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                Start chat
              </button>
              <button
                onClick={() => setGuideActive(true)}
                className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--input)] px-4 py-2.5 text-sm font-medium {textPrimary} transition-colors hover:bg-[var(--elevated)]"
              >
                <BookOpen className="h-4 w-4" strokeWidth={2} />
                Setting up
              </button>
              <button
                onClick={onOpenGuide}
                className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--input)] px-4 py-2.5 text-sm font-medium {textPrimary} transition-colors hover:bg-[var(--elevated)]"
              >
                <UserPlus className="h-4 w-4" strokeWidth={2} />
                Add contact
              </button>
              <button
                onClick={onOpenGuide}
                className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--input)] px-4 py-2.5 text-sm font-medium {textPrimary} transition-colors hover:bg-[var(--elevated)]"
              >
                <Settings className="h-4 w-4" strokeWidth={2} />
                Guide
              </button>
            </div>
          </div>
        ) : (
          <>
            {filteredChats.length === 0 && !searchQuery && (
              <p className="px-4 py-8 text-center text-sm {textMuted}">No conversations yet</p>
            )}
            {filteredChats.length === 0 && searchQuery && (
              <p className="px-4 py-8 text-center text-sm {textMuted}">No matches found</p>
            )}
            {filteredChats.map((chat) => {
              const isActive = activeChatId === chat.id;
              return (
                <button
                  key={chat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveChat(chat.id)}
                  className={`flex w-full flex-col gap-1 border-b border-l-2 border-[var(--border)] px-4 py-3 text-left transition ${
                    isActive
                      ? `border-l-[var(--accent)] ${activeBg} {textPrimary}`
                      : `border-l-transparent {textSecondary} ${hoverBg}`
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="relative shrink-0">
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium ${accentBg} ${accent}`}
                        >
                          {chat.alias
                            .split(/\s+/)
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        {chat.kind === "direct" && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-[var(--sidebar)]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium {isActive ? textPrimary : textSecondary}">
                            {chat.alias}
                          </span>
                          {chat.pinned && (
                            <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 {accent}" aria-label="Pinned" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] {textMuted}">
                          <span className="truncate font-mono text-xs">
                            {chat.recipientPubKey.substring(0, 12)}...
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="flex shrink-0 text-[10px] {textMuted}">
                      {formatTimestamp(chat.updatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="line-clamp-1 text-xs {textMuted} truncate">
                      {chat.kind === "notes" ? "Private Notes" : "End-to-end encrypted"}
                    </span>
                  </div>
                </button>
              );
            })}
          </>
        )}
      </div>

      <div className="shrink-0 border-t border-[var(--border)] px-4 py-3">
        <div className="flex items-center justify-between text-[10px] {textMuted}">
          <span>🔒 E2EE relay only</span>
          <span>0 B stored</span>
        </div>
      </div>

      {!showStandby && !guideActive && (
        <div className="shrink-0 px-4 pb-4">
          <button
            onClick={() => setActiveChat(null)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--input)] px-4 py-2.5 text-sm font-medium {textPrimary} transition-colors hover:bg-[var(--elevated)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            Back to chats
          </button>
        </div>
      )}
    </aside>
  );
}