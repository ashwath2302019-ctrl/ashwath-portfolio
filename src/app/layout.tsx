import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const clashDisplay = localFont({
  src: "../fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash-display",
  weight: "200 700",
  display: "swap",
});

const satoshi = localFont({
  src: "../fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
});

const cabinetGrotesk = localFont({
  src: "../fonts/CabinetGrotesk-Variable.woff2",
  variable: "--font-cabinet-grotesk",
  weight: "100 900",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
});

export const metadata: Metadata = {
  title: "Ashwath S K — Full Stack Developer, Automation Engineer & IoT Builder",
  description:
    "Engineering meets imagination. Portfolio of Ashwath S K — Full Stack Developer, Automation Engineer, IoT & Digital Twin Enthusiast, and Content Creator (44,000+ YouTube Subscribers) based in Coimbatore, India.",
  keywords: [
    "Ashwath S K",
    "Full Stack Developer",
    "Automation Engineer",
    "Playwright",
    "TypeScript",
    "IoT",
    "Digital Twin",
    "ESP32",
    "Coimbatore",
  ],
  authors: [{ name: "Ashwath S K" }],
  openGraph: {
    title: "Ashwath S K — Engineering Meets Imagination",
    description:
      "I build digital experiences, test the systems behind them, and connect software with the physical world.",
    type: "website",
    locale: "en_IN",
    siteName: "Ashwath S K",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashwath S K — Portfolio",
    description:
      "Full Stack Developer, Automation Engineer, IoT Enthusiast & Content Creator.",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${clashDisplay.variable} ${satoshi.variable} ${cabinetGrotesk.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} dark`}
    >
      <body className="min-h-screen bg-[#08090B] font-sans text-[#F5F5F2] antialiased selection:bg-[#FF7548]/30">
        {children}
      </body>
    </html>
  );
}
