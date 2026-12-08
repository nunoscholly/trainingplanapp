import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Instrument_Sans } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], weight: ["600", "800", "900"], variable: "--font-big" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Tempo",
  description: "Your training plan in a calendar. Plan sessions, log how they felt, keep notes.",
  appleWebApp: { capable: true, title: "Tempo", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#100f0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
