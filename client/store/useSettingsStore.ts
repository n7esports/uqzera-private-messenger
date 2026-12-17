"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ThemeMode = "dark" | "light";
export type DensityMode = "standard" | "compact";
export type CornerMode = "rounded" | "crisp";

export interface SettingsState {
  // Theme
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  // Layout
  density: DensityMode;
  setDensity: (density: DensityMode) => void;

  // Message corners
  corners: CornerMode;
  setCorners: (corners: CornerMode) => void;

  // Monospace keys
  monospaceKeys: boolean;
  setMonospaceKeys: (enabled: boolean) => void;

  // Notifications
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
  notificationSounds: boolean;
  setNotificationSounds: (enabled: boolean) => void;
  showPreviews: boolean;
  setShowPreviews: (enabled: boolean) => void;

  // Privacy
  readReceipts: boolean;
  setReadReceipts: (enabled: boolean) => void;
  typingIndicators: boolean;
  setTypingIndicators: (enabled: boolean) => void;
  linkPreviews: boolean;
  setLinkPreviews: (enabled: boolean) => void;
  screenSecurity: boolean;
  setScreenSecurity: (enabled: boolean) => void;

  // Network
  relayUrl: string;
  setRelayUrl: (url: string) => void;

  // Identity (for Account tab)
  username: string;
  setUsername: (name: string) => void;
  bio: string;
  setBio: (bio: string) => void;
  avatarDataUrl: string | null;
  setAvatarDataUrl: (url: string | null) => void;
}

const DEFAULT_RELAY = "wss://relay.uqzera.net";

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Theme
      theme: "dark",
      setTheme: (theme) => set({ theme }),

      // Layout
      density: "standard",
      setDensity: (density) => set({ density }),

      // Corners
      corners: "rounded",
      setCorners: (corners) => set({ corners }),

      // Monospace keys
      monospaceKeys: true,
      setMonospaceKeys: (monospaceKeys) => set({ monospaceKeys }),

      // Notifications
      notificationsEnabled: true,
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      notificationSounds: true,
      setNotificationSounds: (notificationSounds) => set({ notificationSounds }),
      showPreviews: true,
      setShowPreviews: (showPreviews) => set({ showPreviews }),

      // Privacy
      readReceipts: true,
      setReadReceipts: (readReceipts) => set({ readReceipts }),
      typingIndicators: true,
      setTypingIndicators: (typingIndicators) => set({ typingIndicators }),
      linkPreviews: false,
      setLinkPreviews: (linkPreviews) => set({ linkPreviews }),
      screenSecurity: false,
      setScreenSecurity: (screenSecurity) => set({ screenSecurity }),

      // Network
      relayUrl: DEFAULT_RELAY,
      setRelayUrl: (relayUrl) => set({ relayUrl }),

      // Identity
      username: "Anonymous",
      setUsername: (username) => set({ username }),
      bio: "",
      setBio: (bio) => set({ bio }),
      avatarDataUrl: null,
      setAvatarDataUrl: (avatarDataUrl) => set({ avatarDataUrl }),
    }),
    {
      name: "uqzera-client-settings",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);