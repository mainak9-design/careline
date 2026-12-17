import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnalyticsBoot } from "@/components/Analytics";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Careline · Your symptom history, ready for your follow-up",
  description:
    "Careline helps women log symptoms in ten seconds a day between gynaecologist visits, and gives their doctor a one-screen summary before the follow-up.",
  openGraph: {
    title: "Careline",
    description: "Ten seconds a day, a history your doctor has already read.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f6f4f1" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={inter.variable}>
      <body className="min-h-dvh">
        <a href="#main" className="skip-link">Skip to content</a>
        <AnalyticsBoot />
        {children}
      </body>
    </html>
  );
}
