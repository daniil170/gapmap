import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ProgressProvider } from "@/components/ProgressProvider";
import { IntroOverlay } from "@/components/IntroOverlay";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gap Map — Root-Cause Knowledge Diagnostics",
  description:
    "Don't just mark it wrong. Trace why. Step-level math misconception diagnosis and deterministic prerequisite graph traversal.",
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('gapmap:theme');var v=(t==='archival'||t==='obsidian')?t:'obsidian';document.documentElement.setAttribute('data-theme',v);}catch(e){document.documentElement.setAttribute('data-theme','obsidian');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="obsidian"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <ThemeProvider>
          <ProgressProvider>
            <IntroOverlay />
            {children}
            <CookieConsentBanner />
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
