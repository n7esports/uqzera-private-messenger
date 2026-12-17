"use client";

import React, { useState } from "react";
import {
  Smartphone,
  Key,
  Palette,
  Bell,
  Shield,
  Copy,
  Download,
  RotateCcw,
  Check,
  Link2,
} from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";
import { useSessionStore } from "../../store/useSessionStore";

interface SettingsModalProps {
  isOpen: boolean;
  _onClose: () => void;
}

const SETTINGS_TABS = [
  { id: "devices", label: "Linked Devices", icon: Smartphone },
  { id: "account", label: "Account & Keys", icon: Key },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy", icon: Shield },
] as const;

export default function SettingsModal({ isOpen, _onClose }: SettingsModalProps) {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useChatStore();
  const { currentUserAlias, exportKeyfile, rotateSessionKeys, setRelayUrl } = useSessionStore();

  const [activeTab, setActiveTab] = useState<typeof SETTINGS_TABS[number]["id"]>("devices");
  const [relayUrl, setRelayUrlState] = useState("");
  const [density, setDensity] = useState<"standard" | "compact">("standard");
  const [corners, setCorners] = useState<"rounded" | "crisp">("rounded");
  const [monospaceKeys, setMonospaceKeys] = useState(true);
  const [localAlerts, setLocalAlerts] = useState(true);
  const [hidePlaintext, setHidePlaintext] = useState(true);
  const [acousticTone, setAcousticTone] = useState(false);
  const [requireVerification, setRequireVerification] = useState(false);
  const [strictP2P, setStrictP2P] = useState(false);
  const [suppressMetadata, setSuppressMetadata] = useState(false);

  const modalBg = theme === "light" ? "bg-white" : "bg-[var(--modal)]";
  const modalBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  const railBg = theme === "light" ? "bg-slate-50" : "bg-[var(--rail)]";
  const railBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  const inputBg = theme === "light" ? "bg-[var(--light-input)]" : "bg-[var(--input)]";
  const inputBorder = theme === "light" ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const textPrimary = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  const textSecondary = theme === "light" ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  const textMuted = theme === "light" ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = theme === "light" ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const hoverBg = theme === "light" ? "hover:bg-slate-50" : "hover:bg-white/5";
  const activeTabBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const cardBg = theme === "light" ? "bg-white" : "bg-[var(--elevated)]";
  const cardBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";

  const fingerprint = currentUserAlias
    ? Array.from(new TextEncoder().encode(currentUserAlias))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase()
        .match(/.{1,8}/g)
        ?.join(" ") || ""
    : "";

  const handleExportKeyfile = () => {
    const keyfile = exportKeyfile();
    if (keyfile) {
      const blob = new Blob([JSON.stringify(keyfile, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "uqzera-keyfile.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast({ id: crypto.randomUUID(), message: "Keyfile exported", type: "success" });
    }
  };

  const handleRotateKeys = async () => {
    if (confirm("This will force a Double Ratchet key rotation for all active sessions. Continue?")) {
      await rotateSessionKeys();
      showToast({ id: crypto.randomUUID(), message: "Session keys rotated", type: "success" });
    }
  };

  const handleSaveRelayUrl = () => {
    setRelayUrl(relayUrl);
    showToast({ id: crypto.randomUUID(), message: "Relay URL updated", type: "success" });
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast({ id: crypto.randomUUID(), message: `${label} copied`, type: "success" });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "devices":
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-4 rounded-xl {cardBorder} {cardBg}">
              <Link2 className="h-6 w-6 {accent}" strokeWidth={2} />
              <div>
                <h4 className="font-medium {textPrimary}">Direct Peer Device Sync</h4>
                <p className="text-sm {textSecondary}">Link another device by scanning a QR code</p>
              </div>
            </div>
            <button
              onClick={() => {}}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border {inputBorder} {inputBg} font-medium {textPrimary} {hoverBg}"
            >
              <Smartphone className="h-5 w-5" />
              Link Device
            </button>

            <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Authorized Sessions</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg {cardBorder} {cardBg}">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full flex items-center justify-center {accentBg} {accent}">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium {textPrimary}">This Device</p>
                    <p className="text-xs {textMuted}">Chrome on Linux • Active now</p>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${accentBg} ${accent}`}>
                  Current
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg {cardBorder} {cardBg} opacity-50">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full flex items-center justify-center {textMuted}">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium {textPrimary}">iPhone 15 Pro</p>
                    <p className="text-xs {textMuted}">iOS • Last active 2h ago</p>
                  </div>
                </div>
                <button className="px-2 py-1 rounded text-xs {textMuted} {hoverBg} hover:text-red-500">
                  Revoke
                </button>
              </div>
            </div>
          </div>
        );

      case "account":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Public Share ID</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={`uqz1.${fingerprint.replace(/\s/g, "")}`}
                  readOnly
                  className={`flex-1 font-mono text-xs ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary}`}
                />
                <button
                  onClick={() => handleCopy(`uqz1.${fingerprint.replace(/\s/g, "")}`, "Share ID")}
                  className={`px-3 py-2 rounded ${inputBorder} ${inputBg} ${textSecondary} ${hoverBg}`}
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Full Fingerprint</h4>
              <div className={`font-mono text-xs ${inputBorder} ${inputBg} p-3 rounded ${textPrimary} whitespace-pre-wrap`}>
                {fingerprint}
              </div>
              <button
                onClick={() => handleCopy(fingerprint, "Fingerprint")}
                className={`flex items-center gap-1 px-3 py-2 rounded ${inputBorder} ${inputBg} text-sm {textSecondary} ${hoverBg}`}
              >
                <Copy className="h-4 w-4" />
                Copy
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportKeyfile}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border ${inputBorder} {inputBg} font-medium {textPrimary} {hoverBg}`}
              >
                <Download className="h-4 w-4" />
                Export Keyfile
              </button>
              <button
                onClick={handleRotateKeys}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border ${inputBorder} {inputBg} font-medium {textPrimary} {hoverBg} hover:border-red-500 hover:text-red-500`}
              >
                <RotateCcw className="h-4 w-4" />
                Rotate Session Keys
              </button>
            </div>
          </div>
        );

      case "appearance":
        return (
          <div className="space-y-6">
            {/* Theme Selector */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Theme</h4>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => theme !== "dark" && toggleTheme()}
                  className={`relative p-4 rounded-xl border-2 transition-all ${
                    theme === "dark"
                      ? "border-[var(--accent)] bg-[var(--accent-tint)]"
                      : `${cardBorder} ${cardBg} hover:border-[var(--accent)]`
                  }`}
                >
                  {theme === "dark" && (
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-[var(--accent)] flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                  <div className="h-20 w-full rounded-lg bg-gradient-to-br from-[#0A0D10] to-[#0E1217] border border-[#1E2530] mb-3" />
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-[#10B981]" />
                    <div>
                      <p className="font-medium {textPrimary}">Obsidian Dark</p>
                      <p className="text-xs {textMuted}">Default • #0A0D10 / #10B981</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => theme !== "light" && toggleTheme()}
                  className={`relative p-4 rounded-xl border-2 transition-all ${
                    theme === "light"
                      ? "border-[var(--light-accent)] bg-[var(--light-accent-soft)]"
                      : `${cardBorder} ${cardBg} hover:border-[var(--accent)]`
                  }`}
                >
                  {theme === "light" && (
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-[var(--light-accent)] flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                  <div className="h-20 w-full rounded-lg bg-gradient-to-br from-[#F3F4F6] via-white to-white border border-[#E5E7EB] mb-3" />
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-[#0F766E]" />
                    <div>
                      <p className="font-medium {textPrimary}">UQZERA Light</p>
                      <p className="text-xs {textMuted}">Hybrid • Dark rail + Light workspace</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Layout Density */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Layout Density</h4>
              <div className="flex gap-3">
                {(["standard", "compact"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDensity(d)}
                    className={`flex-1 px-4 py-3 rounded-xl border-2 font-medium transition-all ${
                      density === d
                        ? "border-[var(--accent)] bg-[var(--accent-tint)] {accent}"
                        : `${cardBorder} ${cardBg} {textPrimary} hover:border-[var(--accent)]`
                    }`}
                  >
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Corners */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Message Corners</h4>
              <div className="flex gap-3">
                {(["rounded", "crisp"] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCorners(c)}
                    className={`flex-1 px-4 py-3 rounded-xl border-2 font-medium transition-all ${
                      corners === c
                        ? "border-[var(--accent)] bg-[var(--accent-tint)] {accent}"
                        : `${cardBorder} ${cardBg} {textPrimary} hover:border-[var(--accent)]`
                    }`}
                  >
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Monospace Keys Toggle */}
            <div className="flex items-center justify-between p-3 rounded-lg {cardBorder} {cardBg}">
              <div>
                <p className="font-medium {textPrimary}">Monospace Key & Note Rendering</p>
                <p className="text-xs {textMuted}">Render Share IDs, fingerprints, and keys in monospace font</p>
              </div>
              <button
                onClick={() => setMonospaceKeys(!monospaceKeys)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  monospaceKeys ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                }`}
                role="switch"
                aria-checked={monospaceKeys}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    monospaceKeys ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-4">
            {[
              { id: "localAlerts", label: "Local Session Alerts", desc: "Notify when contacts come online or go offline" },
              { id: "hidePlaintext", label: "Hide Plaintext in Notifications", desc: "Show only sender name in system notifications" },
              { id: "acousticTone", label: "Subtle Acoustic Tone", desc: "Play a quiet tone for new messages" },
            ].map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-lg {cardBorder} {cardBg}">
                <div className="flex-1">
                  <p className="font-medium {textPrimary}">{item.label}</p>
                  <p className="text-xs {textMuted}">{item.desc}</p>
                </div>
                <button
                  onClick={() => {
                    if (item.id === "localAlerts") setLocalAlerts(!localAlerts);
                    if (item.id === "hidePlaintext") setHidePlaintext(!hidePlaintext);
                    if (item.id === "acousticTone") setAcousticTone(!acousticTone);
                  }}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    (item.id === "localAlerts" && localAlerts) ||
                    (item.id === "hidePlaintext" && hidePlaintext) ||
                    (item.id === "acousticTone" && acousticTone)
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--border)]"
                  }`}
                  role="switch"
                  aria-checked={
                    item.id === "localAlerts" ? localAlerts : item.id === "hidePlaintext" ? hidePlaintext : acousticTone
                  }
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      (item.id === "localAlerts" && localAlerts) ||
                      (item.id === "hidePlaintext" && hidePlaintext) ||
                      (item.id === "acousticTone" && acousticTone)
                        ? "translate-x-5"
                        : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        );

      case "privacy":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              {[
                { id: "requireVerification", label: "Require Out-of-Band Key Verification", desc: "Block messaging until fingerprints are verified" },
                { id: "strictP2P", label: "Strict P2P Mode", desc: "Disable relay fallback; messages only deliver peer-to-peer" },
                { id: "suppressMetadata", label: "Suppress Metadata & Typing Signals", desc: "Don't send presence, typing, or receipt data" },
              ].map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg {cardBorder} {cardBg}">
                  <button
                    onClick={() => {
                      if (item.id === "requireVerification") setRequireVerification(!requireVerification);
                      if (item.id === "strictP2P") setStrictP2P(!strictP2P);
                      if (item.id === "suppressMetadata") setSuppressMetadata(!suppressMetadata);
                    }}
                    className={`relative h-6 w-11 rounded-full transition-colors flex-shrink-0 mt-0.5 ${
                      (item.id === "requireVerification" && requireVerification) ||
                      (item.id === "strictP2P" && strictP2P) ||
                      (item.id === "suppressMetadata" && suppressMetadata)
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--border)]"
                    }`}
                    role="switch"
                    aria-checked={
                      item.id === "requireVerification"
                        ? requireVerification
                        : item.id === "strictP2P"
                        ? strictP2P
                        : suppressMetadata
                    }
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        (item.id === "requireVerification" && requireVerification) ||
                        (item.id === "strictP2P" && strictP2P) ||
                        (item.id === "suppressMetadata" && suppressMetadata)
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                  <div className="flex-1">
                    <p className="font-medium {textPrimary}">{item.label}</p>
                    <p className="text-xs {textMuted}">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-4 border-t {modalBorder}">
              <h4 className="text-xs font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">Signaling Relay</h4>
              <p className="text-xs {textMuted}">Stateless Render & Signaling Relay WebSocket URL (0B Persisted)</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={relayUrl}
                  onChange={(e) => setRelayUrlState(e.target.value)}
                  placeholder="wss://relay.uqzera.example"
                  className={`flex-1 ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary} placeholder:{textMuted} outline-none focus:border-[var(--accent)]`}
                />
                <button
                  onClick={handleSaveRelayUrl}
                  className={`px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-medium hover:bg-[var(--accent-hover)]`}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
      <div
        className={`w-full max-w-[760px] h-[530px] max-h-[90vh] rounded-2xl ${modalBorder} ${modalBg} overflow-hidden animate-slide-up flex`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        {/* Left Navigation Rail */}
        <aside className={`hidden lg:flex min-h-0 w-[215px] shrink-0 flex-col ${railBorder} ${railBg}`} style={{ width: "215px" }}>
          <div className="p-4 border-b {railBorder}">
            <h2 id="settings-title" className="text-sm font-semibold {textPrimary}">Settings</h2>
          </div>
          <nav className="flex-1 overflow-y-auto p-2 space-y-1">
            {SETTINGS_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? `${activeTabBg} ${accent}`
                    : `${textMuted} ${hoverBg}`
                }`}
              >
                <tab.icon className="h-5 w-5 flex-shrink-0" strokeWidth={2} />
                {tab.label}
              </button>
            ))}
          </nav>
          <div className="p-3 border-t {railBorder} text-center text-xs {textMuted}">
            UQZERA Messenger v1.0.0
          </div>
        </aside>

        {/* Right Content Pane */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="lg:hidden shrink-0 flex items-center justify-between border-b {modalBorder} px-4 py-3">
            <h2 className="text-lg font-semibold {textPrimary}">Settings</h2>
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as any)}
              className={`px-3 py-1.5 rounded-lg border ${inputBorder} ${inputBg} text-sm {textPrimary} outline-none focus:border-[var(--accent)]`}
            >
              {SETTINGS_TABS.map((tab) => (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4 lg:p-6">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
}