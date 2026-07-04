"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Client wrapper around next-themes. attribute="class" stamps .dark on <html>
 * (matches the @custom-variant in globals.css); defaults to the OS preference
 * until the user picks a theme, then persists their choice in localStorage.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
