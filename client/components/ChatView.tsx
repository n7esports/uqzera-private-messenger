"use client";

import { useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useSettingsStore } from "../store/useSettingsStore";
import { type ChatMessage } from "../types/index";
import MessageBubble from "./MessageBubble";
import { ChatHeader } from "./ChatHeader";

const EMPTY_MESSAGES: any = [];

export function ChatView({
  chatId: propChatId,
  onBack,
  _onAddContact,
  onOpenGuide,
  onOpenVerifyKey,
}: {
  chatId?: string | null;
  onBack?: () => void;
  _onAddContact?: () => void;
  onOpenGuide?: () => void;
  onOpenVerifyKey?: () => void;
}) {
  const activeChatId = useChatStore((state) => state.activeChatId);
  const chatId = propChatId || activeChatId;

  const messages = useChatStore((state) =>
    chatId ? state.messagesMap[chatId] ?? EMPTY_MESSAGES : EMPTY_MESSAGES,
  );
  const chats = useChatStore((state) => state.chats);
  const chat = chatId ? chats.find((entry) => entry.id === chatId) ?? null : null;

  const sendMessage = useChatStore((state) => state.sendMessage);
  const [content, setContent] = useState("");

  const { theme, monospaceKeys } = useSettingsStore();

  const handleSend = async () => {
    if (!content.trim() || !chatId) return;
    try {
      await sendMessage(chatId, { content: content.trim() });
      setContent("");
    } catch (error) {
      console.error("Send failed", error);
    }
  };

  const isLight = theme === "light";
  const bgPrimary = isLight ? "bg-white" : "bg-[var(--canvas)]";
  const bgPanel = isLight ? "bg-[var(--light-subtle-surface)]" : "bg-[var(--surface)]";
  const borderColor = isLight ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const textPrimary = isLight ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  const textSecondary = isLight ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  const textMuted = isLight ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = isLight ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const inputBg = isLight ? "bg-[var(--light-input)]" : "bg-[var(--input)]";

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  if (!chatId || !chat) {
    return (
      <div className={`flex-1 h-full flex flex-col items-center justify-center ${bgPrimary} ${textMuted}`}>
        <span className="material-symbols-outlined text-4xl mb-4">forum</span>
        <p className="font-body-md">Select a conversation to start messaging</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-1 h-full flex-col overflow-hidden ${bgPrimary}`}>
      <ChatHeader
        chat={chat}
        onBack={onBack}
        onOpenVerifyKey={onOpenVerifyKey}
        onOpenSettings={onOpenGuide}
        isMobile={isMobile}
      />

      <div className={`flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar ${isMobile ? "pb-20" : ""}`}>
        <div className="flex justify-center mb-8">
          <div className={`rounded-full border ${borderColor} ${bgPanel} px-4 py-1.5 flex items-center gap-2`}>
            <span className={`material-symbols-outlined text-[14px] ${accent}`}>lock</span>
            <span className={`font-label-code-sm ${textSecondary} uppercase tracking-widest`}>End-to-end encrypted</span>
          </div>
        </div>

        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className={`w-16 h-16 rounded-2xl ${bgPanel} flex items-center justify-center mb-4 border ${borderColor}`}>
              <span className={`text-2xl font-semibold ${accent}`}>{chat.alias[0]}</span>
            </div>
            <h2 className={`font-headline-sm ${textPrimary}`}>{chat.alias}</h2>
            <p className={`font-body-sm ${textSecondary} mt-1`}>Direct secure channel established</p>
          </div>
        ) : (
          messages.map((msg: ChatMessage) => (
            <MessageBubble key={msg.id} message={msg} isMe={msg.outgoing} />
          ))
        )}
      </div>

      <div className={`p-4 ${bgPanel} border-t ${borderColor}`}>
        <div className={`max-w-4xl mx-auto flex items-end gap-2 ${inputBg} border ${borderColor} rounded-2xl p-2 focus-within:border-accent/50 transition-colors`}>
          <button className={`p-2 ${textSecondary} hover:${accent} transition`}>
            <span className="material-symbols-outlined">add_circle</span>
          </button>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Secure message..."
            rows={1}
            className={`flex-1 bg-transparent border-none outline-none ${textPrimary} text-sm py-2 resize-none max-h-32 ${monospaceKeys ? "font-mono" : ""}`}
          />
          <button
            onClick={handleSend}
            disabled={!content.trim()}
            className={`p-2 ${accent} disabled:${textMuted} transition`}
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatView;