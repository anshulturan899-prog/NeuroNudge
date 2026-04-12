"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * Shared theme hook — reads/writes the same localStorage key and
 * applies/removes the .light class on <html>. Any component using
 * this hook will stay in sync with every other component using it
 * because they all read from the same DOM class and storage entry.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const handleThemeChange = () => {
      const stored = localStorage.getItem("theme");
      const currentTheme = stored === "light" ? "light" : "dark";
      setThemeState(currentTheme);
      applyTheme(currentTheme);
    };

    handleThemeChange(); // Apply on initial load

    // Listen for custom event from other instances
    window.addEventListener("theme-changed", handleThemeChange);
    
    return () => {
      window.removeEventListener("theme-changed", handleThemeChange);
    };
  }, []);

  const applyTheme = (currentTheme: "light" | "dark") => {
    if (currentTheme === "dark") {
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    }
  };

  const toggleTheme = useCallback(() => {
    // Read the *current* state from local storage or fallback to our local state
    // This avoids strict mode pure-function double execution side effects
    const stored = localStorage.getItem("theme");
    const currentTheme = stored === "light" ? "light" : "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    
    localStorage.setItem("theme", nextTheme);
    applyTheme(nextTheme);
    setThemeState(nextTheme);
    // Broadcast to other components
    window.dispatchEvent(new Event("theme-changed"));
  }, []);

  return { theme, toggleTheme };
}
