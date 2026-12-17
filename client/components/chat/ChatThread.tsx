"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send, Shield, MessageCircle, Clock, Copy, CheckCheck, AlertCircle } from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";

interface ChatThreadProps {
  chatId: string;
  onBackToChats: () => void;
  onOpenVerifyKey: () => void;
}

const TTL_OPTIONS = [
  { value: 0, label: "Off" },
  { value: 60, label: "1m" },
  { value: 300, label: "5m" },
  { value: 3600, label: "1h" },
] as const;

export default function ChatThread({ chatId, onBackToChats, onOpenVerifyKey }: ChatThreadProps) {
  const { theme } = useTheme();
  const {
    chats,
    messagesMap,
    ephemeralTtl,
    setEphemeralTtl,
    sendMessage,
  } = useChatStore();

  const chat = chats.find((c) => c.id === chatId);
  const messages = messagesMap[chatId] || [];
  const [messageText, setMessageText] = useState("");
  const [showTTLMenu, setShowTTLMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ttlIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const canvasBg = theme === "light" ? "bg-[var(--canvas)]" : "bg-[var(--canvas)]";
  const inputBg = theme === "light" ? "bg-[var(--input)]" : "bg-[var(--input)]";
  const inputBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  // eslint-disable-next-line no-unused-vars
  const textPrimary = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  // eslint-disable-next-line no-unused-vars
  const textMuted = theme === "light" ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = theme === "light" ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const accentHover = theme === "light" ? "hover:bg-[var(--light-accent-hover)]" : "hover:bg-[var(--accent-hover)]";
  const msgMeBg = theme === "light" ? "bg-[var(--msg-me-bg)]" : "bg-[var(--msg-me-bg)]";
  const msgMeBorder = theme === "light" ? "border-transparent" : "border-[var(--msg-me-border)]";
  const msgMeText = theme === "light" ? "text-white" : "text-[var(--text-primary)]";
  const msgPeerBg = theme === "light" ? "bg-[var(--msg-peer-bg)]" : "bg-[var(--msg-peer-bg)]";
  const msgPeerBorder = theme === "light" ? "border-[var(--msg-peer-border)]" : "border-[var(--border)]";
  const msgPeerText = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-secondary)]";

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // TTL countdown interval
  useEffect(() => {
    ttlIntervalRef.current = setInterval(() => {
      setEphemeralTtl((ephemeralTtl > 0 ? ephemeralTtl - 1 : 0));
    }, 1000);
    return () => {
      if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    };
  }, [setEphemeralTtl, ephemeralTtl]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || !chat) return;
    const text = messageText;
    setMessageText("");
    try {
      await sendMessage(chatId, { content: text });
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatTTL = (ttl: number) => {
    const mins = Math.floor(ttl / 60);
    const secs = ttl % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  if (!chat) return null;

  return (
    <div className={`flex h-full min-h-0 flex-1 flex-col ${canvasBg}`}>
      {/* Chat Header */}
      <header className="shrink-0 h-[68px] flex items-center justify-between border-b border-[var(--border)] {headerBg} px-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBackToChats}
            className="flex h-8 w-8 items-center justify-center rounded-lg {textMuted} hover:text-[var(--text-primary)] hover:bg-[var(--input)] transition-colors md:hidden"
            aria-label="Back to chats"
          >
            <MessageCircle className="h-5 w-5" strokeWidth={2} />
          </button>
          <div
            className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center text-sm font-medium {accentBg} {accent}"
          >
            {chat.alias
              .split(/\s+/)
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold {textPrimary}">{chat.alias}</h3>
            <div className="flex items-center gap-2 text-[11px]">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${accentBg} ${accent}`}>
                <Shield className="h-2.5 w-2.5" />
                E2EE Active
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Share ID */}
          <div className="hidden md:flex items-center gap-2">
            <span className="font-mono text-xs {textMuted} bg-[var(--input)] px-2 py-1 rounded">
              {chat.recipientPubKey.substring(0, 16)}...
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(chat.recipientPubKey)}
              className="p-1 rounded {textMuted} hover:text-[var(--accent)] hover:bg-[var(--input)] transition-colors"
              aria-label="Copy Share ID"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* TTL Selector */}
          <div className="relative">
            <button
              onClick={() => setShowTTLMenu(!showTTLMenu)}
              className={`flex items-center gap-1 px-2 py-1 rounded border ${inputBorder} bg-[var(--input)] text-xs font-medium {textPrimary} transition-colors`}
              aria-label="Self-destruct timer"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{ephemeralTtl > 0 ? `⏱ ${formatTTL(ephemeralTtl)}` : "Off"}</span>
            </button>
            {showTTLMenu && (
              <div className="absolute right-0 top-full mt-1 z-10 rounded-lg border border-[var(--border)] bg-[var(--elevated)] shadow-lg py-1 min-w-[100px]">
                {TTL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setEphemeralTtl(opt.value);
                      setShowTTLMenu(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-sm {textPrimary} hover:bg-[var(--input)] ${
                      ephemeralTtl === opt.value ? `${accentBg} ${accent}` : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Verify Key Button */}
          <button
            onClick={onOpenVerifyKey}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-white text-[var(--text-primary)] text-xs font-medium hover:bg-[var(--subtle-surface)] transition-colors"
          >
            <Shield className="h-3.5 w-3.5" />
            Verify key
          </button>
        </div>
      </header>

      {/* Encryption Notice */}
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--accent-tint)] px-4 py-2">
        <p className="text-xs {accent} flex items-center gap-1">
          <AlertCircle className="h-3 w-3 flex-shrink-0" />
          Messages are encrypted on-device before relay. The backend handles P2P routing only and never stores message history.
        </p>
      </div>

      {/* Message Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <p className="text-center {textMuted}">No messages yet. Start the conversation!</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.outgoing ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                msg.outgoing
                  ? `${msgMeBg} ${msgMeBorder} ${msgMeText} rounded-br-md`
                  : `${msgPeerBg} ${msgPeerBorder} ${msgPeerText} rounded-bl-md`
              }`}
            >
              <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
              <div className="mt-1 flex items-center justify-end gap-2 text-[10px]">
                <span className={msg.outgoing ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}>
                  {formatTime(msg.timestamp)}
                </span>
                {msg.outgoing && (
                  <>
                    {msg.status === "sent" && <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />}
                    {msg.status === "delivered" && <CheckCheck className="h-3.5 w-3.5" />}
                    {msg.status === "read" && <CheckCheck className="h-3.5 w-3.5 text-[var(--accent)]" />}
                    {msg.ephemeralTimer && msg.ephemeralTimer > 0 && (
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${accentBg} ${accent}`}>
                        <Clock className="h-2.5 w-2.5" />
                        ⏱ {formatTTL(msg.ephemeralTimer)}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer Footer */}
      <footer className="shrink-0 border-t border-[var(--border)] bg-[var(--subbar)] px-4 py-3">
        <div className="flex items-end gap-2">
          <div className="relative flex-1">
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write an end-to-end encrypted message…"
              rows={1}
              className={`w-full min-h-[44px] max-h-[120px] px-4 py-3 pr-12 rounded-xl border ${inputBorder} ${inputBg} text-sm {textPrimary} placeholder:{textMuted} outline-none resize-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]`}
              aria-label="Message input"
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!messageText.trim()}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
              messageText.trim()
                ? `bg-[var(--accent)] text-white ${accentHover}`
                : `bg-[var(--input)] text-[var(--text-muted)] cursor-not-allowed`
            }`}
            aria-label="Send message"
          >
            <Send className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] {textMuted}">
          End-to-end encrypted · messages are not stored on the server
        </p>
      </footer>
    </div>
  );
}