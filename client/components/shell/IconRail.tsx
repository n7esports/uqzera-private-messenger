"use client";

import React from "react";
import { MessageCircle, UserPlus, FileText, BookOpen, Settings } from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";

const UqzeraShieldLogo = ({ size = 20, isLight = false }) => {
  const accent = isLight ? "#0F766E" : "#10B981";
  const fillTint = isLight ? "rgba(15, 118, 110, 0.12)" : "rgba(16, 185, 129, 0.16)";
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M14 2.5L4.5 6.5V13.8C4.5 19.85 8.55 25.45 14 26.8C19.45 25.45 23.5 19.85 23.5 13.8V6.5L14 2.5Z"
        fill={fillTint}
        stroke={accent}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="12.2" r="2.3" fill={accent} />
      <path d="M12.6 13.8L12 18.2H16L15.4 13.8H12.6Z" fill={accent} />
    </svg>
  );
};

type IconRailProps = {
  onOpenContacts?: () => void;
  onOpenSettings?: () => void;
  onOpenIdentity?: () => void;
  className?: string;
};

export default function IconRail({
  onOpenContacts,
  onOpenSettings,
  onOpenIdentity,
  className,
}: IconRailProps) {
  const { theme } = useTheme();
  const setActiveChat = useChatStore((s) => s.setActiveChat);
  const activeChatId = useChatStore((s) => s.activeChatId);
  const guideActive = useChatStore((s) => s.guideActive);
  const setGuideActive = useChatStore((s) => s.setGuideActive);
  const chats = useChatStore((s) => s.chats);
  const privateNotesId = chats.find((c) => c.alias === "Private Notes")?.id ?? null;

  const notesActive =
    (activeChatId === privateNotesId && privateNotesId !== null) || activeChatId === "private-notes";

  const isLight = theme === "light";
  const railBg = isLight ? "bg-[#181C22]" : "bg-[#090C0F]";
  const railBorder = isLight ? "border-[#2E3542]" : "border-[#1E2530]";

  const itemClass = (active: boolean) => {
    const base = "relative w-10 h-10 rounded-[10px] flex items-center justify-center transition-all";
    if (active) {
      return isLight
        ? `${base} bg-[#0F766E]/25 text-[#2DD4BF] border border-[#14B8A6]/35`
        : `${base} bg-[#10B981]/[0.12] text-[#10B981] border border-[#10B981]/30`;
    }
    return `${base} text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#242A35]`;
  };

  return (
    <aside
      className={`${isLight ? "w-[60px]" : "w-16"} shrink-0 ${railBg} border-r ${railBorder} flex flex-col items-center justify-between py-3.5 z-20 transition-colors duration-150 ${className || ""}`}
    >
      <div className="flex flex-col items-center gap-2 w-full">
        <button
          onClick={() => {
            setActiveChat(null);
            setGuideActive(false);
          }}
          className={`w-9 h-9 rounded-[10px] mb-2 flex items-center justify-center transition-colors ${
            isLight
              ? "bg-[#0F766E]/25 text-[#2DD4BF] border border-[#14B8A6]/35 hover:bg-[#0F766E]/35"
              : "bg-[#131820] border border-[#1E2530] hover:border-[#10B981]/50"
          }`}
        >
          <UqzeraShieldLogo size={20} isLight={false} />
        </button>

        {!isLight && <div className="w-6 h-[1px] bg-[#1E2530] mb-2" />}

        <nav className="flex flex-col items-center gap-1.5 w-full px-2">
          <button
            onClick={() => {
              setActiveChat(null);
              setGuideActive(false);
            }}
            className={itemClass(!guideActive && !notesActive && activeChatId === null)}
          >
            {activeChatId === null && !guideActive && !notesActive && !isLight && (
              <span className="absolute -left-2 w-1 h-5 rounded-r-full bg-[#10B981]" />
            )}
            <MessageCircle className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </button>

          <button onClick={onOpenContacts} className={itemClass(false)}>
            <UserPlus className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </button>

          <button
            onClick={() => {
              setActiveChat(privateNotesId ?? "private-notes");
              setGuideActive(false);
            }}
            className={itemClass(!guideActive && notesActive)}
          >
            {notesActive && !isLight && (
              <span className="absolute -left-2 w-1 h-5 rounded-r-full bg-[#10B981]" />
            )}
            <FileText className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </button>

          <button onClick={() => setGuideActive(true)} className={itemClass(guideActive)}>
            {guideActive && !isLight && (
              <span className="absolute -left-2 w-1 h-5 rounded-r-full bg-[#10B981]" />
            )}
            <BookOpen className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </button>
        </nav>
      </div>

      <div className="flex flex-col items-center gap-2 w-full px-2 relative">
        {!isLight && <div className="w-6 h-[1px] bg-[#1E2530] mb-1" />}

        <button
          onClick={onOpenSettings}
          className="w-10 h-10 rounded-[10px] flex items-center justify-center transition-all text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#242A35]"
        >
          <Settings className="w-[19px] h-[19px]" strokeWidth={1.9} />
        </button>

        <button
          onClick={onOpenIdentity}
          className={`w-10 h-10 ${
            isLight
              ? "rounded-[10px] bg-[#242A35] hover:bg-[#2E3644] border border-[#343D4D] text-[#F3F4F6]"
              : "rounded-full bg-[#131820] border border-[#1E2530] hover:border-[#10B981] text-[#F3F4F6]"
          } text-[13px] font-semibold flex items-center justify-center transition-all relative`}
        >
          U
          <span
            className={`absolute bottom-1 right-1 w-2 h-2 rounded-full ${
              isLight ? "bg-[#2DD4BF] ring-2 ring-[#181C22]" : "bg-[#10B981] ring-2 ring-[#090C0F]"
            }`}
          />
        </button>
      </div>
    </aside>
  );
}
