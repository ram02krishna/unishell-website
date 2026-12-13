import type { Metadata } from "next";
import { Bricolage_Grotesque, Martian_Mono } from "next/font/google";
import "./globals.css";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "UniShell: one shell for bash, cmd and PowerShell",
  description:
    "A fast, open-source shell written in Go. Type bash, Windows cmd or PowerShell commands on Windows, macOS and Linux and get identical output.",
  openGraph: {
    title: "UniShell: one shell for bash, cmd and PowerShell",
    description:
      "A fast, open-source shell written in Go. Type bash, Windows cmd or PowerShell commands on Windows, macOS and Linux and get identical output.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "UniShell: one shell for bash, cmd and PowerShell",
    description:
      "A fast, open-source shell written in Go. Type bash, Windows cmd or PowerShell commands on Windows, macOS and Linux and get identical output.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
