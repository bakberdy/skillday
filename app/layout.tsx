import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SkillDay - short paid digital tasks",
    template: "%s | SkillDay",
  },
  description:
    "SkillDay connects digitally skilled university students with small businesses that need a bounded 2-8 hour digital task.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t py-6 text-center text-xs text-muted-foreground">
          SkillDay MVP - built for SDU CSS 468 Digital Marketing. Payment is arranged
          manually by the team.
        </footer>
      </body>
    </html>
  );
}
