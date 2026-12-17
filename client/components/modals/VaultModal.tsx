"use client";

import { useState } from "react";

export default function VaultModal({
  open,
  onClose,
  publicKey,
  onAddContact,
}: {
  open: boolean;
  onClose: () => void;
  publicKey?: string;
  onAddContact?: (_alias: string, _pubKey: string) => void;
}) {
  const [tab, setTab] = useState<"keys" | "add">("keys");
  const [alias, setAlias] = useState("");
  const [contactKey, setContactKey] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-bg-primary/80 backdrop-blur-sm p-4" onClick={onClose}>
      <section
        className="w-full max-w-lg rounded-2xl border border-border-subtle bg-surface-container p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex border-b border-border-subtle mb-6">
          <button
            onClick={() => setTab("keys")}
            className={`pb-3 px-4 font-label-code-md ${tab === "keys" ? "text-accent border-b-2 border-accent" : "text-text-secondary"}`}
          >
            My Identity
          </button>
          <button
            onClick={() => setTab("add")}
            className={`pb-3 px-4 font-label-code-md ${tab === "add" ? "text-accent border-b-2 border-accent" : "text-text-secondary"}`}
          >
            Add Contact
          </button>
        </div>

        {tab === "keys" ? (
          <div className="space-y-4">
            <p className="font-mono text-xs text-text-secondary break-all bg-bg-dim p-3 rounded-xl border border-border-subtle">
              {publicKey || "04a2f8b...84e2"}
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => {
            e.preventDefault();
            if (alias && contactKey) {
              onAddContact?.(alias, contactKey);
              onClose();
            }
          }} className="space-y-4">
            <input
              type="text"
              placeholder="Contact Name"
              className="w-full h-11 px-4 bg-bg-dim border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent outline-none"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
            />
            <textarea
              placeholder="Public Key (Hex or Base64)"
              className="w-full h-24 p-4 bg-bg-dim border border-border-subtle rounded-xl text-text-primary text-xs font-mono focus:border-accent outline-none resize-none"
              value={contactKey}
              onChange={(e) => setContactKey(e.target.value)}
            />
            <button type="submit" className="w-full h-11 bg-accent text-text-inverse font-semibold rounded-xl hover:bg-accent-hover transition">
              Add Contact
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
