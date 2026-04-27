"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Home, 
  Search, 
  History, 
  Menu,
  ChevronRight,
  ShieldAlert,
  UserPlus,
  LogOut,
  Sun,
  Moon
} from "lucide-react";
import { handleLogout as logoutAction } from "../lib/auth-actions";
import { useTheme } from "../lib/useTheme";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  // Close sidebar on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
  }, [isOpen]);

  const menuItems = [
    { name: "Home",    icon: <Home    className="w-4 h-4" />, href: "/" },
    { name: "Analyze", icon: <Search  className="w-4 h-4" />, href: "/analyze" },
    { name: "History", icon: <History className="w-4 h-4" />, href: "/history" },
  ];

  const handleLogout = async () => {
    setIsOpen(false);
    await logoutAction(router);
  };

  return (
    <>
      {/* ─── Hamburger Toggle ─────────────────────────────── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-6 z-[60] p-2 rounded-xl
                   bg-bg-secondary border border-border-glass shadow-lg
                   hover:border-brand-purple/50 transition-all active:scale-95 group"
        aria-label="Toggle Menu"
      >
        <Menu
          className={`w-5 h-5 transition-colors
            ${isOpen ? "text-brand-purple" : "text-text-primary group-hover:text-brand-purple"}`}
        />
      </button>

      {/* ─── Backdrop (click-outside collapses) ───────────── */}
      <div
        className={`fixed inset-0 bg-black/50 z-[54] transition-opacity duration-300
          ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => setIsOpen(false)}
      />

      {/* ─── Sidebar Panel ────────────────────────────────── */}
      <aside
        className={`fixed top-0 left-0 h-full w-[250px] z-[55]
                    bg-bg-secondary border-r border-border-glass shadow-2xl
                    transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                    ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-6 pt-16 pb-6
                        border-b border-border-glass">
          <div className="w-8 h-8 rounded-lg btn-gradient flex items-center justify-center
                          shadow-lg shadow-brand-purple/20 shrink-0">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-black text-base tracking-tight text-text-primary leading-none mb-0.5">
              NeuroNudge
            </h2>
            <p className="text-[9px] uppercase tracking-widest text-text-muted font-bold">
              Security Hub
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between group px-3 py-2.5 rounded-lg transition-all
                  ${isActive
                    ? "bg-brand-purple/10 border border-brand-purple/25 text-brand-purple"
                    : "text-text-secondary hover:bg-bg-primary hover:text-text-primary"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`transition-transform duration-200 group-hover:scale-110
                    ${isActive ? "text-brand-purple" : "text-text-muted group-hover:text-text-primary"}`}>
                    {item.icon}
                  </span>
                  <span className="font-bold text-sm tracking-tight">{item.name}</span>
                </div>
                <ChevronRight
                  className={`w-3 h-3 transition-all duration-200
                    ${isActive ? "opacity-100" : "opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0"}`}
                />
              </Link>
            );
          })}
        </nav>

        {/* ─── Bottom: Theme + Account ──────────────────────── */}
        <div className="absolute bottom-0 left-0 w-full px-4 pb-6 pt-4
                        border-t border-border-glass flex flex-col gap-1">

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-3 py-2
                       text-xs font-bold text-text-secondary rounded-lg
                       hover:bg-bg-primary hover:text-text-primary transition-colors group"
          >
            <div className="flex items-center gap-3">
              {theme === "dark"
                ? <Moon className="w-4 h-4 text-brand-purple" />
                : <Sun  className="w-4 h-4 text-brand-warning" />
              }
              <span>{theme === "dark" ? "Night Mode" : "Day Mode"}</span>
            </div>
            {/* Mini toggle pill */}
            <div className={`relative w-8 h-4 rounded-full transition-colors duration-300
              ${theme === "dark" ? "bg-brand-purple/30" : "bg-brand-warning/30"}`}>
              <span className={`absolute top-0.5 w-3 h-3 rounded-full transition-all duration-300
                ${theme === "dark" ? "left-[18px] bg-brand-purple" : "left-0.5 bg-brand-warning"}`} />
            </div>
          </button>

          {/* Divider */}
          <div className="h-px bg-border-glass my-1" />

          {/* Use another account */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2
                       text-xs font-bold text-text-secondary rounded-lg
                       hover:bg-bg-primary hover:text-text-primary transition-colors group"
          >
            <UserPlus className="w-4 h-4 text-text-muted group-hover:text-brand-info transition-colors" />
            Use another account
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2
                       text-xs font-bold text-text-secondary rounded-lg
                       hover:bg-brand-error/10 hover:text-brand-error transition-colors group"
          >
            <LogOut className="w-4 h-4 text-text-muted group-hover:text-brand-error transition-colors" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
