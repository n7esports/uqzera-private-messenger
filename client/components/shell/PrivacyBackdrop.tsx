import type { ReactNode } from "react";

export default function PrivacyBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex h-full min-h-0 w-full flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 backdrop-blur-[60px] bg-[#0B0F16]/40 pointer-events-none"
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}