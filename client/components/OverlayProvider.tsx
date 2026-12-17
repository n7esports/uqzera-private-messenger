"use client";

import React from "react";
import { useChatStore } from "../store/useChatStore";
import { Toast } from "./Toast";
import VaultModal from "./modals/VaultModal";
import PasscodeModal from "./modals/PasscodeModal";

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const toasts = useChatStore((s) => s.toasts);
  const dismissToast = useChatStore((s) => s.dismissToast);
  
  const vaultModalOpen = useChatStore((s) => s.vaultModalOpen);
  const setVaultModalOpen = useChatStore((s) => s.setVaultModalOpen);
  
  const securityModalOpen = useChatStore((s) => s.securityModalOpen);

  // For testing/mocking purposes, we'll assume these props are handled by the store
  const addContact = useChatStore((s) => s.addContact);

  return (
    <>
      {children}

      {/* Toast Host */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            onDismiss={dismissToast}
          />
        ))}
      </div>

      {/* Modal Host */}
      <VaultModal 
        open={vaultModalOpen} 
        onClose={() => setVaultModalOpen(false)} 
        onAddContact={(alias, key) => addContact(alias, key)}
      />
      
      {/* 
         Note: PasscodeModal and InviteModal often need specific props (configured, roomCode).
         In a real scenario, these would come from the store or a specialized controller.
         We'll mount them with safe defaults or conditional checks if relevant state is added.
      */}
      {securityModalOpen && (
        <PasscodeModal 
          configured={true} 
          onVerify={async () => "primary"} 
        />
      )}
    </>
  );
}
