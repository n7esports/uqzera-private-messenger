"use client";

import { motion } from "framer-motion";

export default function EmptyState({
  onNewChat,
  onSettings,
  onContacts,
  onGuide,
}: {
  onNewChat?: () => void;
  onSettings?: () => void;
  onContacts?: () => void;
  onGuide?: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 bg-[#0A0D14] text-center w-full">

      {/* Glowing Lock Icon */}
      <div className="mb-6 drop-shadow-[0_0_15px_rgba(16,185,129,0.8)]">
        <span className="material-symbols-outlined text-7xl text-[#10B981]">
          lock
        </span>
      </div>

      {/* Text */}
      <h2 className="text-xl font-bold text-white mb-2">
        No active session
      </h2>
      <p className="text-gray-400 mb-8 text-xs md:text-sm">
        Select a thread to establish an E2EE channel.
      </p>

      {/* Four Wide Gray Buttons */}
      <div className="flex flex-row items-center justify-center gap-3 w-full max-w-2xl flex-wrap">
        {[
          { label: "Start chat", onClick: onNewChat },
          { label: "Setting up", onClick: onSettings },
          { label: "Add contact", onClick: onContacts },
          { label: "Guide", onClick: onGuide },
        ].map((item, index) => (
          <motion.button
            key={index}
            onClick={item.onClick}
            whileHover={{ scale: 1.02, backgroundColor: "#2A2E38" }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="px-4 py-1.5 rounded-full bg-[#1C1F26] border border-white/[0.05] text-gray-300 text-sm font-medium transition-colors"
          >
            {item.label}
          </motion.button>
        ))}
      </div>

    </div>
  );
}
