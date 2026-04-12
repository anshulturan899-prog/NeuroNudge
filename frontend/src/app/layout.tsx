"use client";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "./Navbar";
import Sidebar from "./Sidebar";
import Saarthi from "./Saarthi";
import { ThemeToggle } from "./ThemeToggle";
import { usePathname } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login";

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased dark`}>
      <body className="min-h-screen flex flex-col selection:bg-brand-purple/30 text-text-primary bg-bg-primary">
        {!isAuthPage && <Sidebar />}
        {!isAuthPage && <Navbar />}
        {!isAuthPage && <ThemeToggle />}

        <main className={`flex-1 relative ${!isAuthPage ? "pt-16" : ""}`}>
          {children}
        </main>
        {!isAuthPage && <Saarthi />}
      </body>
    </html>
  );
}
