import type { Metadata } from "next";
import { BarbersSection } from "@/components/landing/BarbersSection";
import { BeforeAfterSection } from "@/components/landing/BeforeAfterSection";
import { ExperienceSection } from "@/components/landing/ExperienceSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { LocationSection } from "@/components/landing/LocationSection";
import { PackagesSection } from "@/components/landing/PackagesSection";
import { ServicesSection } from "@/components/landing/ServicesSection";
import { StickyMobileBar } from "@/components/landing/StickyMobileBar";
import s from "@/components/landing/landing.module.css";
import {
  INSTAGRAM_URL,
  MAPS_URL,
  PHONE_DISPLAY,
  type LandingBarberItem,
  type LandingPackageItem,
  type LandingServiceItem,
} from "@/components/landing/types";
import { pickPromotion } from "@/lib/booking/pricing";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Minimal Barbearia — Corte e barba em Perdões/MG | Agende online",
  description:
    "Barbearia no Centro de Perdões/MG, perto do CB Supermercados. Nota 5.0 no AppBarber. Veja horários livres, escolha Thiago ou Gustavo e agende online. Pagamento na barbearia.",
  openGraph: {
    title: "Minimal Barbearia · Perdões/MG",
    description: "Corte preciso. Visual sem excesso. Agende seu horário online em poucos toques.",
    locale: "pt_BR",
    type: "website",
  },
};

function getTodayGroup(now: Date, timeZone: string): "weekday" | "saturday" | "sunday" {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(now);
  if (weekday === "Sat") return "saturday";
  if (weekday === "Sun") return "sunday";
  return "weekday";
}

const BARBER_SHOP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: "Minimal Barbearia",
  description:
    "Barbearia no Centro de Perdões/MG, perto do CB Supermercados. Nota 5.0 no AppBarber. Agende corte e barba online com pagamento presencial.",
  telephone: PHONE_DISPLAY,
  hasMap: MAPS_URL,
  sameAs: [INSTAGRAM_URL],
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
  geo: {
    "@type": "GeoCoordinates",
    latitude: -21.09706497,
    longitude: -45.09000778,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "20:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday"],
      opens: "08:00",
      closes: "18:00",
    },
  ],
};

export default async function HomePage() {
  const now = new Date();

  const [rawServices, rawPackages, rawBarbers, settings] = await Promise.all([
    prisma.service.findMany({
      where: { isActive: true },
      include: {
        promotions: {
          where: {
            isActive: true,
            startsAt: { lte: now },
            endsAt: { gte: now },
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.package.findMany({
      where: { isActive: true },
      include: {
        service: {
          select: { name: true, priceCents: true },
        },
      },
      orderBy: { priceCents: "asc" },
    }),
    prisma.barberProfile.findMany({
      where: { isActive: true },
      include: {
        user: {
          select: { role: true },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
    }),
    prisma.shopSettings.findUnique({
      where: { id: "default" },
    }),
  ]);

  const timezone = settings?.timezone || "America/Sao_Paulo";
  const todayGroup = getTodayGroup(now, timezone);

  const services: LandingServiceItem[] = rawServices.map((svc) => {
    const best = pickPromotion(svc.priceCents, svc.promotions, now);
    return {
      id: svc.id,
      name: svc.name,
      category: svc.category,
      description: svc.description,
      durationMinutes: svc.durationMinutes,
      basePriceCents: svc.priceCents,
      priceCents: best?.priceCents ?? svc.priceCents,
      promotion: best
        ? {
            id: best.promotion.id,
            title: best.promotion.title,
            description: best.promotion.description,
            endsAtIso: best.promotion.endsAt.toISOString(),
            showOnLanding: best.promotion.showOnLanding,
          }
        : null,
    };
  });

  const packages: LandingPackageItem[] = rawPackages.map((pkg) => ({
    id: pkg.id,
    name: pkg.name,
    description: pkg.description,
    priceCents: pkg.priceCents,
    validityDays: pkg.validityDays,
    totalCredits: pkg.totalCredits,
    serviceId: pkg.serviceId,
    serviceName: pkg.service.name,
    serviceBasePriceCents: pkg.service.priceCents,
  }));

  const barbers: LandingBarberItem[] = rawBarbers.map((b) => ({
    id: b.id,
    displayName: b.displayName,
    slug: b.slug,
    bio: b.bio,
    avatarUrl: b.avatarUrl,
    role: b.user.role,
  }));

  return (
    <div className={s.pageRoot}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BARBER_SHOP_JSON_LD) }}
      />

      <LandingMotion />

      <a href="#conteudo" className={s.skipLink}>
        Pular para o conteúdo
      </a>

      <Header />

      <main id="conteudo">
        <HeroSection />
        <ExperienceSection />
        <ServicesSection services={services} timezone={timezone} />
        <PackagesSection packages={packages} />
        <BarbersSection barbers={barbers} />
        <BeforeAfterSection />
        <LocationSection todayGroup={todayGroup} />
        <FaqSection />
        <FinalCtaSection />
      </main>

      <Footer />
      <StickyMobileBar />
    </div>
  );
}
