"use client";

import { useChatStore } from "../store/useChatStore";

export default function MessagesView() {
  const chats = useChatStore((s) => s.chats);
  const setActiveChat = useChatStore((s) => s.setActiveChat);

  return (
    <div className="flex h-full w-full flex-col bg-bg-primary p-6">
      <h1 className="font-headline-md text-text-primary mb-6">Messages</h1>
      <div className="space-y-3">
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => setActiveChat(chat.id)}
            className="flex w-full items-center justify-between rounded-xl border border-border-subtle bg-surface-container p-4 transition hover:bg-surface-bright"
          >
            <div>
              <p className="font-headline-sm text-text-primary text-left">{chat.alias}</p>
              <p className="font-body-sm text-text-secondary text-left">Click to open conversation</p>
            </div>
            <span className="material-symbols-outlined text-text-secondary">chevron_right</span>
          </button>
        ))}
      </div>
    </div>
  );
}
