"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Wifi, Copy, QrCode, Download, Upload, Check, X, Moon, Sun, Smartphone, Laptop, Tablet, Trash2, Edit2 } from "lucide-react";
import { useSettingsStore } from "../store/useSettingsStore";
import { useVaultStore } from "../store/useVaultStore";

export type SettingsSection = "linked-devices" | "account" | "appearance" | "notifications" | "privacy";

export function SettingsView({ section, onClose }: { section: SettingsSection; onClose?: () => void }) {
  const router = useRouter();
  const { theme, setTheme, density, setDensity, corners, setCorners, monospaceKeys, setMonospaceKeys,
    notificationsEnabled, setNotificationsEnabled, notificationSounds, setNotificationSounds,
    showPreviews, setShowPreviews, readReceipts, setReadReceipts, typingIndicators, setTypingIndicators,
    linkPreviews, setLinkPreviews, screenSecurity, setScreenSecurity, relayUrl, setRelayUrl,
    username, setUsername, bio, setBio, avatarDataUrl, setAvatarDataUrl } = useSettingsStore();

  const { identity, setProfile, exportIdentity, importIdentity, lockVault } = useVaultStore();

  const [copied, setCopied] = useState(false);
  const [relayUrlInput, setRelayUrlInput] = useState(relayUrl);
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const [exportData, setExportData] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const publicID = identity
    ? `uqz1.${Array.from(identity.encryptionPublicKey)
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")}`
    : "";

  const isLight = theme === "light";
  const bgPrimary = isLight ? "bg-white" : "bg-[var(--canvas)]";
  const bgPanel = isLight ? "bg-[var(--light-subtle-surface)]" : "bg-[var(--surface)]";
  const bgInput = isLight ? "bg-[var(--light-input)]" : "bg-[var(--input)]";
  const borderColor = isLight ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const textMuted = isLight ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = isLight ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = isLight ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const hoverBg = isLight ? "hover:bg-slate-50" : "hover:bg-white/5";

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const handleExportIdentity = async () => {
    try {
      const data = await exportIdentity();
      setExportData(data);
      setShowExportModal(true);
    } catch (err) {
      console.error("Export failed:", err);
    }
  };

  const handleImportIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    setImportSuccess(false);
    try {
      await importIdentity(importJson);
      setImportSuccess(true);
      setImportJson("");
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Invalid identity file");
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatarPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAvatar = async () => {
    if (!avatarPreview) return;
    try {
      setAvatarDataUrl(avatarPreview);
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      console.error("Failed to save avatar:", err);
    }
  };

  const handleSignOut = () => {
    lockVault();
    router.replace("/lock");
  };

  const renderLinkedDevices = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-headline-sm {textPrimary}">Linked Devices</h3>
          <p className="font-body-sm {textSecondary} mt-1">Manage devices connected to your account</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg border {borderColor} {bgInput} {textPrimary} font-medium text-sm {hoverBg} transition-colors">
          <Wifi className="h-4 w-4" />
          Link New Device
        </button>
      </div>

      <div className="space-y-3">
        {[
          { name: "Current Device", model: navigator.userAgent, lastActive: "Just now", current: true },
          { name: "Desktop - Chrome", model: "Windows 11", lastActive: "2 hours ago", current: false },
          { name: "Mobile - Safari", model: "iOS 17", lastActive: "1 day ago", current: false },
        ].map((device, idx) => (
          <div key={idx} className={`flex items-center gap-4 p-4 rounded-xl border ${borderColor} ${bgPanel} transition-colors`}>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg {accentBg} {accent} flex-shrink-0">
              {device.current ? (
                <Smartphone className="h-5 w-5" />
              ) : idx === 1 ? (
                <Laptop className="h-5 w-5" />
              ) : (
                <Tablet className="h-5 w-5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium {textPrimary} truncate">{device.name}</p>
                {device.current && (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${accentBg} ${accent}`}>
                    This device
                  </span>
                )}
              </div>
              <p className="text-sm {textMuted} truncate">{device.model}</p>
            </div>
            <div className="text-right">
              <p className="text-sm {textSecondary}">Last active</p>
              <p className="text-xs {textMuted}">{device.lastActive}</p>
            </div>
            {!device.current && (
              <button className="p-2 rounded-lg {textMuted} {hoverBg} transition-colors" aria-label="Remove device">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="pt-4 border-t {borderColor} space-y-2 text-xs {textMuted}">
        <p>• Devices are linked via QR code scan</p>
        <p>• Remove a device to revoke its access</p>
        <p>• All linked devices share the same identity</p>
      </div>
    </div>
  );

  const renderAccount = () => (
    <div className="space-y-6 max-w-xl">
      {/* Avatar */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-[var(--accent)] flex items-center justify-center {bgPanel}">
            {avatarPreview || avatarDataUrl ? (
              <img src={(avatarPreview || avatarDataUrl)!} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <span className="text-3xl font-bold {accent}">{username?.[0]?.toUpperCase() || "U"}</span>
            )}
          </div>
          <label className="absolute bottom-0 right-0 cursor-pointer">
            <input type="file" accept="image/*" onChange={handleAvatarChange} className="sr-only" />
            <div className="h-8 w-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white shadow-lg border-2 border-[var(--canvas)]">
              <Edit2 className="h-4 w-4" />
            </div>
          </label>
        </div>
        {avatarFile && (
          <button onClick={handleSaveAvatar} className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium {accentHover} transition-colors">
            Save Avatar
          </button>
        )}
      </div>

      {/* Username */}
      <div className="space-y-2">
        <label className="block text-sm font-medium {textPrimary}">Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={40}
          className={`w-full rounded-lg border ${borderColor} ${bgInput} px-3 py-2 text-sm {textPrimary} placeholder:${textMuted} outline-none focus:border-[var(--accent)]`}
          placeholder="Enter your display name"
        />
      </div>

      {/* Bio */}
      <div className="space-y-2">
        <label className="block text-sm font-medium {textPrimary}">Bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
          rows={3}
          className={`w-full rounded-lg border ${borderColor} ${bgInput} px-3 py-2 text-sm {textPrimary} placeholder:${textMuted} outline-none focus:border-[var(--accent)] resize-none`}
          placeholder="Add a short bio..."
        />
        <p className="text-xs {textMuted} text-right">{bio.length}/160</p>
      </div>

      <button
        onClick={async () => {
          try {
            await setProfile({ name: username, bio });
          } catch (err) {
            console.error("Failed to save profile:", err);
          }
        }}
        className="w-full py-2 rounded-lg bg-[var(--accent)] text-white font-medium {accentHover} transition-colors"
      >
        Save Profile
      </button>

      <div className="pt-4 border-t {borderColor} space-y-4">
        <h4 className="font-medium {textPrimary}">Share ID</h4>
        <div className="space-y-3">
          <div className={`flex gap-2 rounded-lg border ${borderColor} ${bgInput} p-3`}>
            <QrCode className="h-5 w-5 {accent} flex-shrink-0 mt-0.5" />
            <code className="flex-1 font-mono text-xs break-all {textPrimary}">{publicID}</code>
            <button
              onClick={() => handleCopy(publicID)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${copied ? `${accentBg} ${accent}` : `${textMuted} ${hoverBg}`}`}
              aria-label="Copy Share ID"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div className="flex justify-center">
            <canvas id="account-qr-canvas" className="h-32 w-32" width={128} height={128} />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t {borderColor} space-y-4">
        <h4 className="font-medium {textPrimary}">Identity Backup</h4>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleExportIdentity}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border {borderColor} {bgInput} {textPrimary} {hoverBg} transition-colors"
          >
            <Download className="h-4 w-4" />
            Export Identity
          </button>
          <button
            onClick={() => {
              setImportError(null);
              setImportSuccess(false);
              document.getElementById("import-file")?.click();
            }}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border {borderColor} {bgInput} {textPrimary} {hoverBg} transition-colors"
          >
            <Upload className="h-4 w-4" />
            Import Identity
          </button>
        </div>
        <input id="import-file" type="file" accept=".json" className="hidden" onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => setImportJson(event.target?.result as string);
            reader.readAsText(file);
          }
        }} />
      </div>

      {showExportModal && exportData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border {borderColor} {bgPrimary} overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between border-b {borderColor} px-4 py-3">
              <h3 className="text-lg font-semibold {textPrimary}">Export Identity</h3>
              <button onClick={() => setShowExportModal(false)} className="flex h-8 w-8 items-center justify-center rounded-lg {textMuted} {hoverBg}">
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="{textSecondary}">Save this file securely. It contains your encrypted identity.</p>
              <textarea
                value={exportData}
                readOnly
                rows={8}
                className={`w-full font-mono text-xs rounded-lg border ${borderColor} ${bgInput} px-3 py-2 {textPrimary} outline-none`}
              />
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(exportData);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="flex-1 py-2 rounded-lg border {borderColor} {bgInput} {textPrimary} font-medium {hoverBg}"
                >
                  Copy to Clipboard
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([exportData], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `uqzera-identity-${Date.now()}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setShowExportModal(false);
                  }}
                  className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white font-medium {accentHover}"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {importJson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border {borderColor} {bgPrimary} overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between border-b {borderColor} px-4 py-3">
              <h3 className="text-lg font-semibold {textPrimary}">Import Identity</h3>
              <button onClick={() => setImportJson("")} className="flex h-8 w-8 items-center justify-center rounded-lg {textMuted} {hoverBg}">
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="{textSecondary}">Paste the exported identity JSON or select a file.</p>
              <textarea
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                rows={6}
                className={`w-full font-mono text-xs rounded-lg border ${borderColor} ${bgInput} px-3 py-2 {textPrimary} outline-none focus:border-[var(--accent)]`}
                placeholder="Paste identity JSON here..."
              />
              {importError && <p className="text-sm text-red-500">{importError}</p>}
              {importSuccess && <p className="text-sm {accent}">Identity imported successfully!</p>}
              <div className="flex gap-2">
                <button
                  onClick={() => setImportJson("")}
                  className="flex-1 py-2 rounded-lg border {borderColor} {bgInput} {textPrimary} font-medium {hoverBg}"
                >
                  Cancel
                </button>
                <button
                  onClick={handleImportIdentity}
                  disabled={importSuccess}
                  className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white font-medium {accentHover} disabled:opacity-50"
                >
                  {importSuccess ? "Imported" : "Import Identity"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pt-4 border-t {borderColor} space-y-2">
        <button
          onClick={handleSignOut}
          className="w-full py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 font-medium hover:bg-red-500/20 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );

  const renderAppearance = () => (
    <div className="space-y-6 max-w-2xl">
      {/* Theme Selector */}
      <div className="space-y-4">
        <h4 className="font-medium {textPrimary}">Theme</h4>
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: "dark", name: "Obsidian Dark", icon: Moon, desc: "Deep charcoal with emerald accents" },
            { id: "light", name: "UQZERA Light", icon: Sun, desc: "Clean white with teal accents" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as "dark" | "light")}
              className={`relative group p-4 rounded-xl border-2 transition-all ${
                theme === t.id
                  ? "border-[var(--accent)] bg-[var(--accent-tint)]"
                  : `border-[var(--border)] ${bgPanel} ${hoverBg}`
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${theme === t.id ? "bg-[var(--accent)]" : "bg-[var(--input)]"} {accent}`}>
                  <t.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium {textPrimary}">{t.name}</p>
                  <p className="text-xs {textMuted}">{t.desc}</p>
                </div>
              </div>
              {/* Mini preview */}
              <div className={`rounded-lg border ${borderColor} p-3 ${theme === t.id ? "bg-[var(--accent-tint)]" : bgPanel} overflow-hidden`}>
                <div className="space-y-1.5">
                  <div className="h-2 w-3/4 rounded {accentBg}"></div>
                  <div className="h-2 w-1/2 rounded {textMuted}/30"></div>
                  <div className="h-2 w-5/6 rounded {textMuted}/30"></div>
                  <div className="h-2 w-full rounded {accentBg}"></div>
                </div>
              </div>
              {theme === t.id && (
                <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-[var(--accent)] flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Layout Density */}
      <div className="space-y-4 pt-4 border-t {borderColor}">
        <h4 className="font-medium {textPrimary}">Layout Density</h4>
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: "standard", name: "Standard", desc: "Comfortable spacing" },
            { id: "compact", name: "Compact", desc: "More content on screen" },
          ].map((d) => (
            <button
              key={d.id}
              onClick={() => setDensity(d.id as "standard" | "compact")}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                density === d.id
                  ? "border-[var(--accent)] bg-[var(--accent-tint)]"
                  : `border-[var(--border)] ${bgPanel} ${hoverBg}`
              }`}
            >
              <p className="font-medium {textPrimary}">{d.name}</p>
              <p className="text-xs {textMuted} mt-1">{d.desc}</p>
              {density === d.id && <div className="mt-2 h-0.5 w-full bg-[var(--accent)] rounded" />}
            </button>
          ))}
        </div>
      </div>

      {/* Message Corners */}
      <div className="space-y-4 pt-4 border-t {borderColor}">
        <h4 className="font-medium {textPrimary}">Message Corners</h4>
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: "rounded", name: "Rounded", desc: "Soft, friendly bubbles" },
            { id: "crisp", name: "Crisp", desc: "Sharp, squared corners" },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setCorners(c.id as "rounded" | "crisp")}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                corners === c.id
                  ? "border-[var(--accent)] bg-[var(--accent-tint)]"
                  : `border-[var(--border)] ${bgPanel} ${hoverBg}`
              }`}
            >
              <p className="font-medium {textPrimary}">{c.name}</p>
              <p className="text-xs {textMuted} mt-1">{c.desc}</p>
              {corners === c.id && <div className="mt-2 h-0.5 w-full bg-[var(--accent)] rounded" />}
            </button>
          ))}
        </div>
      </div>

      {/* Monospace Keys */}
      <div className="space-y-4 pt-4 border-t {borderColor}">
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <p className="font-medium {textPrimary}">Monospace Keys</p>
            <p className="text-xs {textMuted}">Display public keys and Share IDs in monospace font</p>
          </div>
          <button
            onClick={() => setMonospaceKeys(!monospaceKeys)}
            className={`relative h-6 w-11 rounded-full transition-colors flex items-center p-1 ${
              monospaceKeys ? "bg-[var(--accent)]" : "bg-[var(--input)]"
            }`}
            role="switch"
            aria-checked={monospaceKeys}
          >
            <span className={`h-4 w-4 rounded-full bg-white transition-transform ${monospaceKeys ? "translate-x-6" : "translate-x-0"}`} />
          </button>
        </label>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-6 max-w-xl">
      <div className="space-y-4">
        <h4 className="font-medium {textPrimary}">Notifications</h4>
        <div className="space-y-3">
          {[
            { id: "enabled", label: "Push Notifications", desc: "Receive notifications for new messages", value: notificationsEnabled, onChange: setNotificationsEnabled },
            { id: "sounds", label: "Notification Sounds", desc: "Play a sound when a message arrives", value: notificationSounds, onChange: setNotificationSounds },
            { id: "previews", label: "Message Previews", desc: "Show message content in notifications", value: showPreviews, onChange: setShowPreviews },
          ].map((item) => (
            <label key={item.id} className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium {textPrimary}">{item.label}</p>
                <p className="text-xs {textMuted}">{item.desc}</p>
              </div>
              <button
                onClick={() => item.onChange(!item.value)}
                className={`relative h-6 w-11 rounded-full transition-colors flex items-center p-1 ${
                  item.value ? "bg-[var(--accent)]" : "bg-[var(--input)]"
                }`}
                role="switch"
                aria-checked={item.value}
              >
                <span className={`h-4 w-4 rounded-full bg-white transition-transform ${item.value ? "translate-x-6" : "translate-x-0"}`} />
              </button>
            </label>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t {borderColor} space-y-2 text-xs {textMuted}">
        <p>• Notifications are processed locally on your device</p>
        <p>• No message content leaves your device for push</p>
        <p>• System notification settings may override these</p>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="space-y-6 max-w-xl">
      <div className="space-y-4">
        <h4 className="font-medium {textPrimary}">Privacy & Security</h4>
        <div className="space-y-3">
          {[
            { id: "readReceipts", label: "Read Receipts", desc: "Let contacts see when you've read their messages", value: readReceipts, onChange: setReadReceipts },
            { id: "typing", label: "Typing Indicators", desc: "Show when you're typing a message", value: typingIndicators, onChange: setTypingIndicators },
            { id: "linkPreviews", label: "Link Previews", desc: "Automatically generate previews for shared links", value: linkPreviews, onChange: setLinkPreviews },
            { id: "screenSecurity", label: "Screen Security", desc: "Prevent screenshots and screen recording", value: screenSecurity, onChange: setScreenSecurity },
          ].map((item) => (
            <label key={item.id} className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium {textPrimary}">{item.label}</p>
                <p className="text-xs {textMuted}">{item.desc}</p>
              </div>
              <button
                onClick={() => item.onChange(!item.value)}
                className={`relative h-6 w-11 rounded-full transition-colors flex items-center p-1 ${
                  item.value ? "bg-[var(--accent)]" : "bg-[var(--input)]"
                }`}
                role="switch"
                aria-checked={item.value}
              >
                <span className={`h-4 w-4 rounded-full bg-white transition-transform ${item.value ? "translate-x-6" : "translate-x-0"}`} />
              </button>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t {borderColor}">
        <h4 className="font-medium {textPrimary}">Network</h4>
        <div className="space-y-3">
          <div className="space-y-2">
            <label className="block text-sm font-medium {textPrimary}">Relay Server</label>
            <input
              type="url"
              value={relayUrlInput}
              onChange={(e) => setRelayUrlInput(e.target.value)}
              className={`w-full rounded-lg border ${borderColor} ${bgInput} px-3 py-2 text-sm {textPrimary} placeholder:${textMuted} outline-none focus:border-[var(--accent)] font-mono text-xs`}
              placeholder="wss://relay.example.com"
            />
            <p className="text-xs {textMuted}">WebSocket endpoint for P2P message routing</p>
          </div>
          <button
            onClick={() => setRelayUrl(relayUrlInput)}
            className="px-4 py-2 rounded-lg border {borderColor} {bgInput} {textPrimary} font-medium {hoverBg} transition-colors"
          >
            Save Relay URL
          </button>
        </div>
      </div>

      <div className="pt-4 border-t {borderColor} space-y-2 text-xs {textMuted}">
        <p>• Read receipts and typing are E2EE</p>
        <p>• Link previews are fetched locally when enabled</p>
        <p>• Screen security uses OS-level protections</p>
      </div>
    </div>
  );

  const content = (
    <div className={`flex h-full w-full flex-col ${bgPrimary} p-6 md:p-10 overflow-y-auto`}>
      <div className="flex items-center justify-between mb-8 pb-6 border-b {borderColor}">
        <div>
          <h1 className="font-headline-md {textPrimary} capitalize">{section.replace("-", " ")}</h1>
          <p className="font-body-sm {textSecondary} mt-1">Configure your secure workspace parameters.</p>
        </div>
        <button
          onClick={() => onClose?.()}
          className="grid h-10 w-10 place-items-center rounded-xl {bgPanel} {hoverBg} {textSecondary} transition"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>
      </div>

      <div className="max-w-3xl mx-auto w-full">
        {section === "linked-devices" && renderLinkedDevices()}
        {section === "account" && renderAccount()}
        {section === "appearance" && renderAppearance()}
        {section === "notifications" && renderNotifications()}
        {section === "privacy" && renderPrivacy()}
      </div>
    </div>
  );

  // Draw QR code for Account tab
  useEffect(() => {
    if (section === "account" && publicID) {
      const canvas = document.getElementById("account-qr-canvas") as HTMLCanvasElement;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = isLight ? "#ffffff" : "#0a0d10";
          ctx.fillRect(0, 0, 128, 128);
          ctx.fillStyle = isLight ? "#000000" : "#ffffff";
          // Simple QR placeholder
          ctx.font = "10px monospace";
          ctx.textAlign = "center";
          ctx.fillText("uqz1...", 64, 60);
        }
      }
    }
  }, [section, publicID, isLight]);

  return content;
}

export default SettingsView;