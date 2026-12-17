"use client";

import { motion } from "framer-motion";
import ContextMenu from "./ui/ContextMenu";
import { useChatStore } from "../store/useChatStore";
import { useSettingsStore, type DensityMode, type CornerMode } from "../store/useSettingsStore";
import { type ChatMessage } from "../types/index";
import { ClockPendingIcon } from "./icons/outline/ClockPendingIcon";
import { SingleTickSentIcon } from "./icons/outline/SingleTickSentIcon";
import { DoubleTickReadIcon } from "./icons/outline/DoubleTickReadIcon";
import { BlueTicksDeliveredIcon } from "./icons/outline/BlueTicksDeliveredIcon";
import { FailedMessageIcon } from "./icons/outline/FailedMessageIcon";

type DisplayStatus = ChatMessage["status"] | "failed";

function DeliveryStatus({ status }: { status: DisplayStatus }) {
  const indicators = {
    queued: {
      label: "Sending",
      className: "text-text-secondary",
      icon: <ClockPendingIcon width={14} height={14} />,
    },
    relayAccepted: {
      label: "Relay accepted",
      className: "text-text-secondary",
      icon: <DoubleTickReadIcon width={14} height={14} />,
    },
    sent: {
      label: "Sent",
      className: "text-text-secondary",
      icon: <SingleTickSentIcon width={14} height={14} />,
    },
    delivered: {
      label: "Delivered",
      className: "text-text-secondary",
      icon: <BlueTicksDeliveredIcon width={14} height={14} />,
    },
    read: {
      label: "Read",
      className: "text-text-secondary",
      icon: <DoubleTickReadIcon width={14} height={14} />,
    },
    failed: {
      label: "Failed to send",
      className: "text-error",
      icon: <FailedMessageIcon width={14} height={14} />,
    },
  } satisfies Record<DisplayStatus, { label: string; className: string; icon: React.ReactNode }>;
  const indicator = indicators[status];

  return (
    <span
      role="img"
      aria-label={indicator.label}
      className={indicator.className}
      title={indicator.label}
    >
      {indicator.icon}
    </span>
  );
}

export default function MessageBubble({
  message,
  isMe,
}: {
  message: ChatMessage;
  isMe: boolean;
}) {
  const { density, corners, monospaceKeys } = useSettingsStore();
  const alignment = isMe ? "justify-end" : "justify-start";
  const bubbleMargin = isMe ? "ml-auto" : "mr-auto";
  const bubbleBg = isMe ? "bg-accent-emerald/25" : "bg-white/5";
  const bubbleGlass = isMe ? "backdrop-blur-[20px] border-[0.5px] border-accent-emerald/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" : "backdrop-blur-[20px] border-[0.5px] border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
  
  const radiusMap: Record<CornerMode, string> = {
    rounded: isMe ? "rounded-xl rounded-tr-sm rounded-br-xl" : "rounded-xl rounded-tl-sm rounded-bl-xl",
    crisp: isMe ? "rounded-none" : "rounded-none",
  };
  const bubbleRadius = radiusMap[corners] || radiusMap.rounded;

  const densityMap: Record<DensityMode, string> = {
    compact: "px-2.5 py-1.5 text-xs",
    standard: "px-3 py-2 text-sm",
  };
  const densityClass = densityMap[density] || densityMap.standard;

  const maxWidthMap: Record<DensityMode, string> = {
    compact: "max-w-[60%]",
    standard: "max-w-[70%]",
  };
  const maxWidthClass = maxWidthMap[density] || maxWidthMap.standard;

  const minWidthMap: Record<DensityMode, string> = {
    compact: "min-w-[60px]",
    standard: "min-w-[80px]",
  };
  const minWidthClass = minWidthMap[density] || minWidthMap.standard;

  const status = message.status as DisplayStatus;

  return (
    <ContextMenu
      items={[
        { label: "Reply", onClick: () => useChatStore.getState().setReplyTo({ id: message.id, alias: message.senderPubKey.slice(0, 8), excerpt: message.content }) },
        { label: "Copy text", onClick: () => void navigator.clipboard.writeText(message.content) },
      ]}
    >
    <div className={`relative flex ${alignment} gap-2`}>
      <motion.div
        className={`inline-flex flex-col ${bubbleRadius} ${densityClass} ${maxWidthClass} ${minWidthClass} ${bubbleMargin} ${bubbleBg} ${bubbleGlass} break-words text-text-primary w-fit`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        drag={isMe ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={(_, info) => {
          if (isMe && info.offset.x < -50) {
            useChatStore.getState().setReplyTo({
              id: message.id,
              alias: message.senderPubKey.slice(0, 8),
              excerpt: message.content,
            });
          }
        }}
      >
        {message.replyTo && (
          <div className="mb-2 rounded-lg border border-hairline bg-surface/60 px-3 py-2">
            <p className="text-[10px] font-medium text-text-primary">{message.replyTo.alias}</p>
            <p className="line-clamp-1 text-xs text-text-secondary">
              {message.replyTo.excerpt}
            </p>
          </div>
        )}

        <p className={`whitespace-pre-wrap break-words leading-tight text-text-primary ${monospaceKeys ? "font-mono" : ""}`}>
          {message.content}
        </p>

        <div className="mt-0.5 flex items-end justify-end gap-1">
          {isMe && <DeliveryStatus status={status} />}
          <span className="text-[10px] text-white/70 ml-2 inline-flex items-center gap-0.5 self-end mt-1 tabular-nums">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        </div>
      </motion.div>
    </div>
    </ContextMenu>
  );
}
