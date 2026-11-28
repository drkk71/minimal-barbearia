import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-syne",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-jetbrains",
  preload: false,
});

export const metadata: Metadata = {
  title: "Minimal Barbearia",
  description: "Minimal Barbearia em Perdões/MG. Corte, barba e cuidado com hora marcada.",
  applicationName: "Minimal Barbearia",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Minimal" },
  other: { "apple-mobile-web-app-capable": "yes" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };

const fontVars = {
  "--font-display-base": `${syne.style.fontFamily}, "Arial Black", system-ui, -apple-system, sans-serif`,
  "--font-sans-base": `${inter.style.fontFamily}, system-ui, -apple-system, "Segoe UI", sans-serif`,
  "--font-mono-base": `${jetbrainsMono.style.fontFamily}, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      style={fontVars}
    >
      <body>{children}</body>
    </html>
  );
}
