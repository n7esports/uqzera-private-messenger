"use client";

import { useChatStore } from "../store/useChatStore";
import type { Channel } from "../types";

export function ChannelsView() {
  const channels = useChatStore((s) => s.channels);
  const addChannel = useChatStore((s) => s.addChannel);
  const showToast = useChatStore((s) => s.showToast);

  const handleCreate = () => {
    const name = prompt("Channel name (e.g. #ops)");
    if (!name) return;
    const ch: Channel = {
      id: crypto.randomUUID(),
      name,
      icon: "hub",
      memberCount: 1,
      category: "private",
      lastActivity: new Date().toISOString(),
      lastSnippet: "Channel created",
      verified: false,
      idHash: "0x00",
      broadcastOnly: false,
      ephemeralHours: 24,
      broadcasts: [],
    };
    addChannel(ch);
    showToast({
      id: crypto.randomUUID(),
      message: `Joined ${name}`,
      type: "success",
    });
  };

  return (
    <div className="flex h-full w-full flex-col bg-bg-primary p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-headline-md text-text-primary">Channels</h1>
          <p className="font-body-sm text-text-secondary mt-1">Encrypted broadcast networks</p>
        </div>
        <button 
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-text-inverse rounded-xl font-semibold hover:bg-accent-hover transition"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Create Channel
        </button>
      </div>

      {channels.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60">
          <div className="w-20 h-20 rounded-3xl bg-surface-container flex items-center justify-center mb-6 border border-border-subtle">
            <span className="material-symbols-outlined text-4xl text-text-secondary">hub</span>
          </div>
          <p className="font-headline-sm text-text-primary">No active channels</p>
          <p className="font-body-md text-text-secondary max-w-xs mt-2">
            Join or create a channel to begin broadcasting end-to-end encrypted updates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {channels.map((ch) => (
            <div key={ch.id} className="p-4 rounded-2xl border border-border-subtle bg-surface-container hover:border-accent/30 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-bg-dim flex items-center justify-center text-accent border border-border-subtle">
                   <span className="material-symbols-outlined">{ch.icon || 'hub'}</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-text-primary">{ch.name}</h3>
                  <p className="font-label-code-sm text-text-secondary uppercase tracking-wider">{ch.category}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ChannelsView;
