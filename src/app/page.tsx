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
import { listCatalog } from "@/lib/booking/pricing";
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

function getTodayWeekday(now: Date, timeZone: string): number {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(now);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
}

function getTodayGroup(todayWeekday: number): "weekday" | "saturday" | "sunday" {
  if (todayWeekday === 6) return "saturday";
  if (todayWeekday === 0) return "sunday";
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
  const nowMs = now.getTime();

  const [catalogServices, rawPackages, rawBarbers, settings] = await Promise.all([
    listCatalog(now),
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
  const todayWeekday = getTodayWeekday(now, timezone);
  const todayGroup = getTodayGroup(todayWeekday);

  const services: LandingServiceItem[] = catalogServices.map((svc) => {
    const eligiblePromos = svc.promotions
      .filter(
        (p) =>
          p.showOnLanding &&
          p.startsAt.getTime() <= nowMs &&
          nowMs <= p.endsAt.getTime() &&
          p.promoPriceCents < svc.basePriceCents,
      )
      .map((p) => ({
        ...p,
        isActiveToday: p.daysOfWeek.length === 0 || p.daysOfWeek.includes(todayWeekday),
      }))
      .sort((a, b) => {
        if (a.promoPriceCents !== b.promoPriceCents) {
          return a.promoPriceCents - b.promoPriceCents;
        }
        const aUnrestricted = a.daysOfWeek.length === 0 ? 0 : 1;
        const bUnrestricted = b.daysOfWeek.length === 0 ? 0 : 1;
        if (aUnrestricted !== bUnrestricted) return aUnrestricted - bUnrestricted;
        if (a.isActiveToday !== b.isActiveToday) return a.isActiveToday ? -1 : 1;
        return 0;
      });

    const featuredPromo = eligiblePromos[0] ?? null;

    return {
      id: svc.serviceId,
      name: svc.name,
      category: svc.category,
      description: svc.description,
      durationMinutes: svc.durationMinutes,
      basePriceCents: svc.basePriceCents,
      priceCents: svc.priceCents,
      landingPromotion: featuredPromo
        ? {
            id: featuredPromo.id,
            title: featuredPromo.title,
            promoPriceCents: featuredPromo.promoPriceCents,
            daysOfWeek: featuredPromo.daysOfWeek,
            endsAtIso: featuredPromo.endsAt.toISOString(),
            showOnLanding: featuredPromo.showOnLanding,
            isActiveToday: featuredPromo.isActiveToday,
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
        <ServicesSection services={services} timezone={timezone} todayWeekday={todayWeekday} />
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
