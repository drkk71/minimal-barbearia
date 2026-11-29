import type { Metadata, Viewport } from "next";
import { BarbersSection } from "@/components/landing/BarbersSection";
import { BeforeAfterSection } from "@/components/landing/BeforeAfterSection";
import { ExperienceSection } from "@/components/landing/ExperienceSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { HeroSection, MarqueeStrip } from "@/components/landing/HeroSection";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { LocationSection } from "@/components/landing/LocationSection";
import { PackagesSection } from "@/components/landing/PackagesSection";
import { FALLBACK_PACKAGES, toLandingPackages, type LandingPackage } from "@/components/landing/packages";
import { REVEAL_BOOT_SCRIPT } from "@/components/landing/reveal-boot";
import "@/components/landing/landing-v2.css";
import { prisma } from "@/lib/prisma";

// Always read live packages from PostgreSQL at request time; `next build` never
// touches the database (no DATABASE_URL needed at build on Vercel).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Minimal Barbearia — Corte e barba em Perdões/MG | Agende online",
  description:
    "Barbearia no Centro de Perdões/MG, perto do CB Supermercados. Nota 5.0 no AppBarber. Veja horários livres, escolha Thiago ou Gustavo e agende online. Pagamento na barbearia.",
  openGraph: {
    title: "Minimal Barbearia · Perdões/MG",
    description: "Corte preciso. Estética minimal. Agende seu horário online em poucos toques.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#F9F9F7", viewportFit: "cover" };

const BARBER_SHOP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: "Minimal Barbearia",
  description:
    "Barbearia no Centro de Perdões/MG, perto do CB Supermercados. Nota 5.0 no AppBarber. Agende corte e barba online com pagamento presencial.",
  telephone: "(35) 99881-0820",
  hasMap: "https://www.google.com/maps/search/?api=1&query=-21.09706497,-45.09000778",
  sameAs: ["https://www.instagram.com/minimalbarbearia/"],
  paymentAccepted: "Dinheiro, Pix, Cartão de Débito, Cartão de Crédito",
  priceRange: "R$ 15 - R$ 150",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua Fernão Dias, 308A — Centro",
    addressLocality: "Perdões",
    addressRegion: "MG",
    postalCode: "37260-000",
    addressCountry: "BR",
  },
  geo: { "@type": "GeoCoordinates", latitude: -21.09706497, longitude: -45.09000778 },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "20:00",
    },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "08:00", closes: "18:00" },
  ],
};

/** Live packages from PostgreSQL; canonical catalogue when the DB is missing, empty or down. */
async function loadPackages(): Promise<LandingPackage[]> {
  if (!process.env.DATABASE_URL) return FALLBACK_PACKAGES;
  try {
    const rows = await prisma.package.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        priceCents: true,
        validityDays: true,
        totalCredits: true,
        service: { select: { name: true, priceCents: true } },
      },
    });
    const packages = toLandingPackages(rows);
    return packages.length > 0 ? packages : FALLBACK_PACKAGES;
  } catch (error) {
    console.error("[landing] pacotes indisponíveis, usando catálogo padrão:", error);
    return FALLBACK_PACKAGES;
  }
}

export default async function HomePage() {
  const packages = await loadPackages();

  return (
    <div className="lp-v2" suppressHydrationWarning>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BARBER_SHOP_JSON_LD) }} />

      <div className="grain-overlay" aria-hidden="true" />
      <Header />

      <main>
        <HeroSection />
        <MarqueeStrip />
        <BarbersSection />
        <BeforeAfterSection />
        <ExperienceSection />
        <PackagesSection packages={packages} />
        <LocationSection />
        <FaqSection />
        <FinalCtaSection />
      </main>

      <Footer />

      {/* Same timing as the approved preview: reveal boots during parse, before first paint. */}
      <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT_SCRIPT }} />
      <LandingMotion />
    </div>
  );
}
