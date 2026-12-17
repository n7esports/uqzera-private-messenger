"use client";

import { useRef, useState } from "react";

export default function PasscodeModal({
  configured,
  onVerify,
}: {
  configured: boolean;
  onVerify: (_p: string) => Promise<"primary" | "decoy" | null>;
}) {
  const [passcode, setPasscode] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-bg-primary px-5">
      <section className="w-full max-w-sm rounded-2xl border border-border-subtle bg-surface-container p-8 shadow-2xl">
        <div className="text-center mb-8">
          <span className="material-symbols-outlined text-4xl text-accent mb-4">lock</span>
          <h1 className="font-headline-md text-text-primary">
            {configured ? "Unlock UQZERA" : "Secure your vault"}
          </h1>
        </div>

        <form onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          await onVerify(passcode);
          setBusy(false);
        }} className="space-y-4">
          <input
            type="password"
            maxLength={12}
            className="h-14 w-full rounded-xl border border-border bg-bg-dim text-center font-mono text-2xl text-text-primary outline-none focus:border-accent"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ""))}
            ref={inputRef}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 rounded-xl bg-accent font-semibold text-text-inverse hover:bg-accent-hover transition disabled:opacity-50"
          >
            {busy ? "Authenticating..." : "Unlock"}
          </button>
        </form>
      </section>
    </div>
  );
}
