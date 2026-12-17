"use client";

import React from "react";
import {
  MessageCircle,
  UserPlus,
  FileText,
  Shield,
  Clock,
  Zap,
  EyeOff,
  WifiOff,
  Database,
  ArrowRight,
  Check,
} from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";

interface GuideViewProps {
  onOpenChats: () => void;
  onOpenScanQR: () => void;
  onOpenPrivateNotes: () => void;
  onArmTTL: () => void;
  onOpenVerifyKey: () => void;
  onOpenAccountSettings: () => void;
}

const SECTIONS = [
  {
    id: "getting-started",
    title: "GETTING STARTED",
    items: [
      {
        icon: MessageCircle,
        title: "Start a conversation",
        description: "Tap the Chats icon, then press \"Start chat\" to begin an E2EE session.",
        action: { label: "Open Chats", onClick: "onOpenChats" },
      },
      {
        icon: UserPlus,
        title: "Add a contact",
        description: "Scan their QR code or paste their Share ID to exchange keys.",
        action: { label: "Scan QR", onClick: "onOpenScanQR" },
      },
      {
        icon: FileText,
        title: "Create a Private Note",
        description: "Your local encrypted vault for keys, passwords, and thoughts.",
        action: { label: "Open Notes", onClick: "onOpenPrivateNotes" },
      },
    ],
  },
  {
    id: "privacy-controls",
    title: "PRIVACY CONTROLS",
    items: [
      {
        icon: Clock,
        title: "Self-destruct timer",
        description: "Set messages to auto-delete after 1 min, 5 min, or 1 hour.",
        action: { label: "Arm 1 min timer", onClick: "onArmTTL" },
      },
      {
        icon: Shield,
        title: "Verify safety fingerprint",
        description: "Compare fingerprints out-of-band to confirm identity.",
        action: { label: "Verify now", onClick: "onOpenVerifyKey" },
      },
      {
        icon: EyeOff,
        title: "Hide plaintext in notifications",
        description: "Prevent message content from appearing in system notifications.",
        action: { label: "Open Settings", onClick: "onOpenAccountSettings" },
      },
    ],
  },
  {
    id: "using-the-app",
    title: "USING THE APP",
    items: [
      {
        icon: Zap,
        title: "P2P Relay",
        description: "Messages route peer-to-peer; the relay never sees plaintext.",
      },
      {
        icon: WifiOff,
        title: "Strict P2P Mode",
        description: "Disable relay fallback for maximum privacy (may affect delivery).",
      },
      {
        icon: Database,
        title: "Zero server storage",
        description: "0 bytes of messages, notes, or keys ever touch our servers.",
      },
    ],
  },
] as const;

export default function GuideView({
  onOpenChats,
  onOpenScanQR,
  onOpenPrivateNotes,
  onArmTTL,
  onOpenVerifyKey,
  onOpenAccountSettings,
}: GuideViewProps) {
  const { theme } = useTheme();
  const guideActive = useChatStore((s) => s.guideActive);

  const canvasBg = theme === "light" ? "bg-[var(--canvas)]" : "bg-[var(--canvas)]";
  const cardBg = theme === "light" ? "bg-white" : "bg-[var(--elevated)]";
  const cardBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  // eslint-disable-next-line no-unused-vars
  const textPrimary = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  // eslint-disable-next-line no-unused-vars
  const textSecondary = theme === "light" ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  // eslint-disable-next-line no-unused-vars
  const textMuted = theme === "light" ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = theme === "light" ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const hoverBg = theme === "light" ? "hover:bg-slate-50" : "hover:bg-white/5";

  const actions: Record<string, () => void> = {
    onOpenChats,
    onOpenScanQR,
    onOpenPrivateNotes,
    onArmTTL,
    onOpenVerifyKey,
    onOpenAccountSettings,
  };

  if (!guideActive) return null;

  return (
    <div className={`flex h-full min-h-0 flex-1 flex-col overflow-y-auto p-6 ${canvasBg}`}>
      <div className="max-w-2xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="text-center py-4">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-tint)] {accent}">
            <Shield className="h-8 w-8" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold {textPrimary}">Welcome to UQZERA</h1>
          <p className="mt-2 {textSecondary}">End-to-end encrypted messaging. Zero server storage.</p>
        </div>

        {/* Sections */}
        {SECTIONS.map((section) => (
          <section key={section.id} className="space-y-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] {textMuted} micro-label">
              {section.title}
            </h2>
            <div className="space-y-3">
              {section.items.map((item, idx) => (
                <div
                  key={`${section.id}-${idx}`}
                  className={`group flex items-start gap-4 p-4 rounded-xl ${cardBorder} ${cardBg} transition-colors ${hoverBg}`}
                >
                  <div className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-lg ${accentBg} ${accent}`}>
                    <item.icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium {textPrimary}">{item.title}</h3>
                    <p className="mt-1 text-sm {textSecondary}">{item.description}</p>
                    {item.action && (
                      <button
                        onClick={actions[item.action.onClick]}
                        className="mt-2 inline-flex items-center gap-1 text-sm font-medium {accent} hover:underline"
                      >
                        {item.action.label}
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </button>
                    )}
                  </div>
                  {item.action && (
                    <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Check className="h-5 w-5 {accent}" strokeWidth={2.5} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Bottom CTA */}
        <div className="mt-8 pt-6 border-t border-[var(--border)] text-center">
          <p className="{textSecondary}">Ready to start messaging securely?</p>
          <button
            onClick={onOpenChats}
            className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-medium hover:bg-[var(--accent-hover)] transition-colors"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={2} />
            Open Chats
          </button>
        </div>
      </div>
    </div>
  );
}