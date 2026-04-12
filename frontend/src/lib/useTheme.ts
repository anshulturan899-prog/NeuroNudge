"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * Shared theme hook — reads/writes the same localStorage key and
 * applies/removes the .light class on <html>. Any component using
 * this hook will stay in sync with every other component using it
 * because they all read from the same DOM class and storage entry.
 */
export function useTheme() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const dark = stored !== "light";
    setIsDark(dark);
    applyTheme(dark);
  }, []);

  const applyTheme = (dark: boolean) => {
    if (dark) {
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    }
  };

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      applyTheme(next);
      return next;
    });
  }, []);

  return { isDark, toggleTheme };
}
