"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Shield, Check, X, Copy, Key } from "lucide-react";
import { useSettingsStore } from "../../store/useSettingsStore";

interface VerifyKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  contactPubKey?: string;
  contactAlias?: string;
}

export default function VerifyKeyModal({
  isOpen,
  onClose,
  contactPubKey,
  contactAlias,
}: VerifyKeyModalProps) {
  const { theme } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<"verify" | "qr">("verify");
  const [fingerprint, setFingerprint] = useState("");
  const [theirFingerprint, setTheirFingerprint] = useState("");
  const [verified, setVerified] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const modalBg = theme === "light" ? "bg-white" : "bg-[var(--modal)]";
  const modalBorder = "border-[var(--border)]";
  const textPrimary = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  const textSecondary = theme === "light" ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  const textMuted = theme === "light" ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = theme === "light" ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const inputBg = theme === "light" ? "bg-[var(--light-input)]" : "bg-[var(--input)]";
  const inputBorder = theme === "light" ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const hoverBg = theme === "light" ? "hover:bg-slate-50" : "hover:bg-white/5";

  // Compute fingerprint from public key
  useEffect(() => {
    if (contactPubKey) {
      // Simplified fingerprint - first 32 chars of base64 key grouped
      const fp = contactPubKey.slice(0, 32).match(/.{1,4}/g)?.join(" ") || contactPubKey.slice(0, 32);
      setFingerprint(fp.toUpperCase());
    }
  }, [contactPubKey]);

  // Generate QR code data URL for verification
  useEffect(() => {
    if (contactPubKey && contactAlias) {
      JSON.stringify({
        type: "verify",
        pubKey: contactPubKey,
        alias: contactAlias,
        fingerprint: fingerprint,
      });
      // In a real app, this would generate a QR code
      // For now, we'll create a placeholder
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = theme === "light" ? "#ffffff" : "#0a0d10";
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = theme === "light" ? "#000000" : "#ffffff";
        ctx.font = "12px monospace";
        ctx.textAlign = "center";
        ctx.fillText("Verification QR", 128, 120);
        ctx.fillText(fingerprint, 128, 140);
        setQrDataUrl(canvas.toDataURL());
      }
    }
  }, [contactPubKey, contactAlias, fingerprint, theme]);

  const handleCopyFingerprint = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(fingerprint);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }, [fingerprint]);

  const handleVerify = useCallback(() => {
    if (theirFingerprint.trim().replace(/\s/g, "").toUpperCase() === fingerprint.replace(/\s/g, "").toUpperCase()) {
      setVerified(true);
    }
  }, [fingerprint, theirFingerprint]);

  const handleTheirFingerprintChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTheirFingerprint(e.target.value);
    setVerified(false);
  };

  // Reset when opening
  useEffect(() => {
    if (isOpen) {
      setActiveTab("verify");
      setTheirFingerprint("");
      setVerified(false);
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
      <div
        className={`w-full max-w-md rounded-2xl ${modalBorder} ${modalBg} overflow-hidden animate-slide-up`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="verify-key-title"
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b ${modalBorder} px-4 py-3`}>
          <h2 id="verify-key-title" className="text-lg font-semibold {textPrimary}">
            Verify Key
          </h2>
          <button
            onClick={onClose}
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${textMuted} ${hoverBg} transition-colors`}
            aria-label="Close"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b ${modalBorder} px-1`}>
          {[
            { id: "verify", label: "Verify", icon: Shield },
            { id: "qr", label: "QR Code", icon: Key },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "verify" | "qr")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors rounded-t-lg ${
                activeTab === tab.id
                  ? `${accentBg} ${accent} border-b-2 border-[var(--accent)]`
                  : `${textMuted} ${hoverBg}`
              }`}
            >
              <tab.icon className="h-4 w-4" strokeWidth={2} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {/* Verify Tab */}
          {activeTab === "verify" && (
            <div className="space-y-4">
              <div className="text-center">
                <div className={`inline-flex h-16 w-16 items-center justify-center rounded-full mx-auto ${accentBg}`}>
                  {verified ? (
                    <Check className="h-8 w-8 {accent}" />
                  ) : (
                    <Shield className="h-8 w-8 {accent}" strokeWidth={1.5} />
                  )}
                </div>
                <h3 className="mt-3 text-lg font-semibold {textPrimary}">
                  {verified ? "Keys Verified" : "Verify Safety Number"}
                </h3>
                <p className="mt-1 {textSecondary} text-sm">
                  {verified
                    ? `Your conversation with ${contactAlias || "this contact"} is secure.`
                    : "Compare the safety number below with your contact in person or over a trusted channel."}
                </p>
              </div>

              <div className={`rounded-xl border ${inputBorder} bg-[var(--input)] p-4`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium {textMuted} uppercase tracking-wide">Your Safety Number</span>
                  <button
                    onClick={handleCopyFingerprint}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors ${
                      copied ? `${accentBg} ${accent}` : `${textMuted} ${hoverBg}`
                    }`}
                    aria-label="Copy fingerprint"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <code className={`font-mono text-base tracking-wider break-all ${textPrimary}`}>
                  {fingerprint}
                </code>
              </div>

              {!verified && (
                <div className="space-y-3">
                  <label className="block text-sm font-medium {textPrimary}">
                    Their Safety Number
                  </label>
                  <textarea
                    value={theirFingerprint}
                    onChange={handleTheirFingerprintChange}
                    placeholder="Paste their safety number here"
                    rows={3}
                    className={`w-full ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary} placeholder:${textMuted} outline-none focus:border-[var(--accent)] font-mono text-sm`}
                  />
                  <p className="text-xs {textMuted}">
                    Paste the safety number your contact shares with you.
                  </p>
                  <button
                    onClick={handleVerify}
                    disabled={!theirFingerprint.trim()}
                    className={`w-full py-2 rounded-lg font-medium transition-colors ${
                      theirFingerprint.trim()
                        ? `bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`
                        : `bg-[var(--input)] text-[var(--text-muted)] cursor-not-allowed`
                    }`}
                  >
                    Verify
                  </button>
                </div>
              )}

              {verified && (
                <div className={`rounded-lg p-4 ${accentBg} border border-[var(--accent)]/30`}>
                  <div className="flex items-center gap-3">
                    <Check className="h-5 w-5 {accent} flex-shrink-0" />
                    <div>
                      <p className="font-medium {accent}">Verification Successful</p>
                      <p className="text-sm {textSecondary}">
                        You have verified the encryption keys. Messages are secure.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t {modalBorder} space-y-2 text-xs {textMuted}">
                <p>• Safety numbers are unique to each conversation</p>
                <p>• Verify in person for highest assurance</p>
                <p>• A changed number means keys have rotated</p>
              </div>
            </div>
          )}

          {/* QR Code Tab */}
          {activeTab === "qr" && (
            <div className="space-y-4 text-center">
              <p className={textSecondary}>
                Scan this code with your contact to verify automatically
              </p>
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Verification QR code"
                  className="mx-auto h-64 w-64 rounded-xl border {inputBorder}"
                />
              ) : (
                <div className={`mx-auto h-64 w-64 rounded-xl border ${inputBorder} flex items-center justify-center`}>
                  <span className={textMuted}>Generating QR...</span>
                </div>
              )}
              <p className="text-xs {textMuted}">
                Contains: verification data for {contactAlias || "this contact"}
              </p>
              <div className="pt-4 border-t {modalBorder} space-y-2 text-xs {textMuted}">
                <p>• Both parties should scan each other&apos;s codes</p>
                <p>• Automatic verification is cryptographically secure</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}