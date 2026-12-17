"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { copyTextToClipboard } from "../../lib/clipboard";

export default function InviteModal({
  open,
  roomCode,
  onClose,
}: {
  open: boolean;
  roomCode: string;
  onClose: () => void;
}) {
  const [qrCode, setQrCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !roomCode) return;

    let cancelled = false;
    import("qrcode")
      .then((QRCode) =>
        QRCode.toDataURL(roomCode, {
          errorCorrectionLevel: "M",
          margin: 2,
          width: 256,
          color: { dark: "#0A0D14", light: "#F9FAFB" },
        })
      )
      .then((dataUrl) => {
        if (!cancelled) setQrCode(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setError("Unable to generate QR code.");
      });

    return () => { cancelled = true; };
  }, [open, roomCode]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-bg-primary/80 backdrop-blur-sm p-4" onClick={onClose}>
      <section
        className="w-full max-w-sm rounded-2xl border border-border-subtle bg-surface-container p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="font-label-code-sm text-accent uppercase tracking-widest">Out-of-band access</p>
            <h2 className="font-headline-sm text-text-primary mt-1">Scan to connect</h2>
          </div>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="bg-white p-4 rounded-2xl flex justify-center mb-6">
          {qrCode ? <Image src={qrCode} alt="QR" width={200} height={200} /> : <div className="h-50 w-50 bg-surface animate-pulse" />}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={async () => {
            await copyTextToClipboard(roomCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent py-3 font-medium text-text-inverse hover:bg-accent-hover transition"
        >
          <span className="material-symbols-outlined text-sm">{copied ? "check" : "content_copy"}</span>
          {copied ? "Copied" : "Copy 256-bit key"}
        </motion.button>
      </section>
    </div>
  );
}
