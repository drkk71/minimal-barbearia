import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Minimal Barbearia",
  description: "Minimal Barbearia em Perdões/MG. Corte, barba e cuidado com hora marcada.",
  applicationName: "Minimal Barbearia",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Minimal" },
  other: { "apple-mobile-web-app-capable": "yes" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
