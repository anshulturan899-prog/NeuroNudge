"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "../lib/useTheme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="fixed bottom-8 left-8 z-50 p-3.5 rounded-full
                 bg-bg-secondary border border-border-glass
                 shadow-[0_0_20px_rgba(0,0,0,0.15)]
                 hover:scale-110 hover:border-brand-purple/50
                 active:scale-95 transition-all duration-200
                 flex items-center justify-center backdrop-blur-md"
    >
      {theme === "dark"
        ? <Moon className="w-5 h-5 text-brand-purple" />
        : <Sun  className="w-5 h-5 text-brand-warning" />
      }
    </button>
  );
}
