"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useChatStore } from "../store/useChatStore";
import ChatList from "./chatList/ChatList";
import NotesSidebar from "./chatList/NotesSidebar";

export default function Sidebar() {
  const pathname = usePathname();
  const searchQuery = useChatStore((s) => s.searchQuery);
  const setSearchQuery = useChatStore((s) => s.setSearchQuery);
  
  // Determine view based on pathname
  const isNotes = pathname.startsWith("/chats/notes") || pathname.includes("private-notes");
  const isSettings = pathname.startsWith("/settings");

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex h-full w-80 shrink-0 flex-col border-r border-border-subtle bg-surface-container-low transition-colors duration-300"
      aria-label="Sidebar navigation"
    >
      {/* 1. Logo Section */}
      <div className="flex h-16 items-center px-6 pt-2 shrink-0">
        <h1 
          className="font-headline-sm tracking-tight text-text-primary"
          style={{ letterSpacing: "-0.02em" }}
        >
          UQZERA
        </h1>
      </div>

      {/* 2. Search Section */}
      <div className="px-4 pb-4 shrink-0">
        <div className="relative group">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg group-focus-within:text-accent transition-colors">
            search
          </span>
          <input
            type="text"
            placeholder="Search or start new chat"
            className="w-full h-10 pl-10 pr-4 bg-bg-dim border border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-accent/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 3. Dynamic Content (Chats List) */}
      <div className="flex-1 overflow-hidden">
        {isNotes ? (
          <NotesSidebar />
        ) : isSettings ? (
          <div className="p-6">
            <h2 className="font-label-code-md text-text-secondary uppercase tracking-[0.1em] mb-4">
              Settings
            </h2>
          </div>
        ) : (
          <ChatList />
        )}
      </div>

      {/* Footer / Status */}
      <div className="p-4 border-t border-border-subtle">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          <span className="font-label-code-sm text-text-secondary uppercase tracking-wider">
            Relay Node Active
          </span>
        </div>
      </div>
    </motion.aside>
  );
}
