import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono, Instrument_Serif } from "next/font/google";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { SITE_URL } from "@/lib/site";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Ashwath S K — Full Stack Developer, Automation Engineer & IoT Builder",
    template: "%s | Ashwath S K",
  },
  description:
    "Engineering meets imagination. Portfolio of Ashwath S K — Full Stack Developer, Automation Engineer, IoT & Digital Twin Enthusiast, and Content Creator (44,000+ YouTube Subscribers) based in Coimbatore, India.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
  },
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
  authors: [{ name: "Ashwath S K", url: SITE_URL }],
  creator: "Ashwath S K",
  openGraph: {
    title: "Ashwath S K — Engineering Meets Imagination",
    description:
      "I build digital experiences, test the systems behind them, and connect software with the physical world.",
    url: SITE_URL,
    type: "website",
    locale: "en_IN",
    siteName: "Ashwath S K",
    images: [
      {
        url: "/assets/portraits/front.webp",
        width: 1024,
        height: 1280,
        alt: "Ashwath S K — Full Stack Developer, Automation Engineer & IoT Builder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashwath S K — Portfolio",
    description:
      "Full Stack Developer, Automation Engineer, IoT Enthusiast & Content Creator.",
    images: ["/assets/portraits/front.webp"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Ashwath S K",
      url: SITE_URL,
      image: `${SITE_URL}/assets/portraits/front.webp`,
      jobTitle: "Full Stack Developer & Automation Engineer",
      description: PORTFOLIO_DATA.identity.statement,
      email: PORTFOLIO_DATA.identity.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Coimbatore",
        addressRegion: "Tamil Nadu",
        addressCountry: "IN",
      },
      sameAs: [
        PORTFOLIO_DATA.identity.github,
        PORTFOLIO_DATA.identity.linkedin,
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Ashwath S K — Portfolio",
      description: PORTFOLIO_DATA.identity.statement,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
