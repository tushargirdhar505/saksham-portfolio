import type { Metadata, Viewport } from "next";
import { Caveat, Geist, Geist_Mono } from "next/font/google";
import { themeScript } from "@/lib/theme";
import { dropScript } from "@/lib/assemble";
import { Providers } from "@/components/Providers";
import { Cursor } from "@/components/chrome/Cursor";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// handwriting, for the project cards in the Work folder
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  preload: false, // only the project cards use it, far below the fold
});

export const metadata: Metadata = {
  title: "Saksham Bhambri — AI Engineer",
  description:
    "Saksham Bhambri is an AI engineer in New Delhi building LLM-powered products with RAG, LangChain, FastAPI and React.",
  openGraph: {
    title: "Saksham Bhambri — AI Engineer",
    description: "Building LLM-powered products, from RAG pipelines to full-stack apps people use.",
    type: "website",
    locale: "en_IN",
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#080808" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} antialiased`}
    >
      <head>
        {/* Sets data-theme before the first paint, so there is no flash of the wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Hides the hero elements until the gravity drop places them */}
        <script dangerouslySetInnerHTML={{ __html: dropScript }} />
        {/* Without JavaScript the load animation never runs, so show everything */}
        <noscript>
          <style>{`[data-intro],[data-drop]{opacity:1!important;visibility:visible!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh text-ink">
        <a
          href="#about"
          className="sr-only z-[120] rounded-full bg-ink px-5 py-3 text-[14px] text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
        <Cursor />
      </body>
    </html>
  );
}
