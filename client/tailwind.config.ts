import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        deepobsidian: "#0A0D14",
        deepobsidianPanel: "#0F131C",
        "deepobsidian-elevated": "#111827",

        cyberemerald: "#10B981",
        "cyberemerald-hover": "#059669",
        "cyberemerald-soft": "#34D399",
        accent: "#10B981",

        onyx: "#0A0D14",
        obsidian: "#0F131C",
        charcoal: "#181C24",

        onyxText: "#E5E7EB",
        slate: "#6B7280",
        slateSoft: "#9CA3AF",

        border: "#E5E7EB",
        "border-subtle": "rgba(255, 255, 255, 0.07)",
        "border-accent": "rgba(16, 185, 129, 0.3)",

        error: "#EF4444",
        success: "#22C55E",
        warning: "#F59E0B",
      },
    },
  },
  plugins: [],
};
export default config;