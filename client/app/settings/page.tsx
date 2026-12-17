"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SettingsSidebar } from "@/components/settings/SettingsSidebar";
import { SettingsView, type SettingsSection } from "@/components/SettingsView";

const DEFAULT_SECTION: SettingsSection = "linked-devices";

export default function SettingsPage() {
  const [section, setSection] = useState<SettingsSection>(DEFAULT_SECTION);
  const router = useRouter();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-transparent">
      <SettingsSidebar active={section} onSelect={setSection} />
      <main className="flex-1 overflow-hidden">
        <SettingsView section={section} onClose={() => router.push("/chats")} />
      </main>
    </div>
  );
}
