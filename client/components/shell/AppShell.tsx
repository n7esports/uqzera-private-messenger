"use client";

import { useState } from "react";
import { useChatStore, type ChatState } from "../../store/useChatStore";
import AcceptContactModal from "../modals/AcceptContactModal";
import ChatList from "../chatList/ChatList";
import NotesSidebar from "../chatList/NotesSidebar";
import IconRail from "./IconRail";

const UqzeraWordmark = ({ isLight = false, onDarkSidebar = false }) => (
  <div
    className={`flex items-center select-none tracking-[0.14em] font-bold text-[15px] ${
      isLight && !onDarkSidebar ? 'text-[#111827]' : 'text-[#F3F4F6]'
    }`}
  >
    <span>UQ</span>
    <span className={isLight ? (onDarkSidebar ? 'text-[#2DD4BF]' : 'text-[#0F766E]') : 'text-[#10B981]'}>Z</span>
    <span>ERA</span>
  </div>
);

export default function AppShell({
  onOpenIdentity: _onOpenIdentity,
  onOpenChat,
  onOpenGuide,
  onOpenSettings,
  guideActive = false,
  onAddContactRequest,
  contactsActive: _contactsActive = false,
}: {
  onOpenIdentity?: () => void;
  onOpenChat?: () => void;
  onOpenGuide?: () => void;
  onOpenSettings?: () => void;
  guideActive?: boolean;
  onAddContactRequest?: () => void;
  contactsActive?: boolean;
}) {

  const [acceptRequest, setAcceptRequest] = useState<{ senderKey: string; packet: unknown } | null>(null);
  const pendingRequests = useChatStore((s: ChatState) => s.pendingRequests);
  const activeChatId = useChatStore((s: ChatState) => s.activeChatId);
  const chats = useChatStore((s: ChatState) => s.chats);
  const notesId = chats.find((chat) => chat.alias === "Private Notes")?.id ?? "private-notes";
  const notesActive = activeChatId === notesId;
  const dismissPendingRequest = useChatStore((s: ChatState) => s.dismissPendingRequest);

  return (
    <>
    <div className="flex h-full min-h-0 w-full overflow-hidden bg-[#0A0D14] md:w-auto">
      <IconRail onOpenContacts={onAddContactRequest} onOpenSettings={onOpenSettings} className="hidden md:flex w-16 shrink-0" />
      <aside aria-label="Chats sidebar" className="hidden h-full min-h-0 w-80 shrink-0 flex-col overflow-hidden border-r border-white/5 bg-[#0d1117] md:flex">
        {!notesActive && (
          <>
            <div className="px-4 pt-4 pb-3 shrink-0">
              {/* Logo / brand */}
              <div className="flex h-14 items-center gap-3">
                <UqzeraWordmark isLight={false} onDarkSidebar={true} />
              </div>
            </div>

            {pendingRequests.length > 0 && (
              <div className="px-4 pb-2">
                {pendingRequests.map((req) => (
                  <div key={req.senderEncryptionPubKey} className="mb-2 rounded-lg border border-hairline bg-surface-container p-3">
                    <p className="text-xs text-on-surface">New chat request from {req.senderEncryptionPubKey.substring(0,8)}...</p>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => setAcceptRequest({ senderKey: req.senderEncryptionPubKey, packet: req.packet })} className="rounded bg-primary px-2 py-1 text-xs text-on-primary">Accept</button>
                      <button onClick={() => dismissPendingRequest(req.senderEncryptionPubKey)} className="rounded border border-hairline px-2 py-1 text-xs text-on-surface">Dismiss</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <ChatList
              guideActive={guideActive}
              onOpenChat={onOpenChat}
              onOpenGuide={onOpenGuide}
            />
          </>
        )}
      {notesActive && <NotesSidebar />}

      {/* Divider above bottom section */}
      <div className="mx-4 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }} />

      <AcceptContactModal
        open={!!acceptRequest}
        senderEncryptionPubKey={acceptRequest?.senderKey || ""}
        packet={acceptRequest?.packet || null}
        onClose={() => setAcceptRequest(null)}
      />

    </aside>
    </div>
    </>
  );
}