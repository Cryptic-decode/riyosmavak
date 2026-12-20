import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/data/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Riyos Mavak Limited | Building Materials in Lagos",
    template: "%s | Riyos Mavak Limited",
  },
  description: siteConfig.description,
  keywords: [
    "cement supplier Lagos",
    "concrete blocks Lagos",
    "building materials Ibeju-Lekki",
    "building materials Awoyaya",
    "Riyos Mavak Limited",
  ],
  openGraph: {
    title: "Riyos Mavak Limited",
    description: siteConfig.description,
    locale: "en_NG",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
