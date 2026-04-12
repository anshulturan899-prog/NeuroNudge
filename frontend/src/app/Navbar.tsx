"use client";

import Link from "next/link";
import { Lock, ShieldAlert, Sun, Moon } from "lucide-react";
import { useRouter } from "next/navigation";
import { handleLogout as logoutAction } from "../lib/auth-actions";
import { useTheme } from "../lib/useTheme";

export function Navbar() {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logoutAction(router);
  };

  return (
    <header className="fixed top-0 z-40 w-full border-b border-border-glass bg-bg-secondary/80 backdrop-blur-xl h-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex h-full items-center justify-between px-6 pl-20">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg btn-gradient flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <span className="font-black text-xl tracking-tight text-text-primary">GuardOps</span>
        </Link>

        <nav className="text-sm font-bold text-text-secondary flex items-center gap-6">
          <Link href="/pricing" className="hover:text-text-primary transition-colors">
            Pricing
          </Link>

          <div className="w-[1px] h-4 bg-border-glass" />

          {/* Day / Night Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-border-glass bg-bg-primary hover:border-brand-purple/50 transition-all hover:scale-105 active:scale-95"
          >
            {isDark
              ? <Moon className="w-4 h-4 text-brand-purple" />
              : <Sun  className="w-4 h-4 text-brand-warning" />
            }
          </button>

          <div className="w-[1px] h-4 bg-border-glass" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-bg-primary hover:bg-border-glass rounded-lg transition-colors border border-border-glass text-text-primary"
          >
            <Lock className="w-4 h-4 text-brand-error" /> Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
