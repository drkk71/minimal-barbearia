import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
const prisma = new PrismaClient();
const services: [string, number, number, string][] = [
  ["Corte", 3500, 30, "Cabelo"],
  ["Corte (1 pente geral)", 2000, 30, "Cabelo"],
  ["Corte Infantil", 3500, 30, "Cabelo"],
  ["Pezinho", 1500, 15, "Acabamento"],
  ["Barba", 2500, 30, "Barba"],
  ["Barboterapia", 3000, 30, "Barba"],
  ["Pezinho e Barba", 4000, 45, "Combos"],
  ["Corte e Barba", 5500, 60, "Combos"],
  ["Corte e Barboterapia", 6000, 60, "Combos"],
  ["Corte e Sobrancelha", 4300, 30, "Combos"],
  ["Corte, Barba e Sobrancelha", 6000, 60, "Combos"],
  ["Corte, Barboterapia e Sobrancelha", 6000, 75, "Combos"],
  ["Camuflagem", 2500, 15, "Estética"],
  ["Hidratação", 1500, 15, "Estética"],
  ["Limpeza facial", 2500, 30, "Estética"],
  ["Depilação no Nariz", 1500, 15, "Estética"],
  ["Depilação na Orelha", 1500, 15, "Estética"],
  ["Depilação Nariz e Orelha", 2500, 15, "Estética"],
];
async function main() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "true")
    throw new Error("Demo accounts are disabled in production; set ALLOW_DEMO_SEED explicitly if intended.");
  const passwordHash = await hash("Minimal@2026", 12);
  await prisma.$transaction(async (tx) => {
    await tx.shopSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
    const accounts = [
      { email: "thiago@minimal.test", name: "Thiago Fernandes", role: "ADMIN" as const, slug: "thiago", displayName: "Thiago", avatarUrl: "/images/v2/thiago-studio-color.png" },
      { email: "gustavo@minimal.test", name: "Gustavo", role: "BARBER" as const, slug: "gustavo", displayName: "Gustavo", avatarUrl: "/images/v2/gustavo-studio-color.png" },
    ];
    for (const [sortOrder, account] of accounts.entries()) {
      const user = await tx.user.upsert({ where: { email: account.email }, update: {},
        create: { email: account.email, name: account.name, role: account.role, passwordHash } });
      const barber = await tx.barberProfile.upsert({ where: { slug: account.slug }, update: {},
        create: { userId: user.id, slug: account.slug, displayName: account.displayName, avatarUrl: account.avatarUrl, sortOrder } });
      // Colour studio portraits (v2). Only fills an empty or legacy editorial avatar — never overrides an admin's own photo.
      await tx.barberProfile.updateMany({ where: { id: barber.id, OR: [{ avatarUrl: null }, { avatarUrl: "" }, { avatarUrl: `/images/${account.slug}-editorial.png` }] },
        data: { avatarUrl: account.avatarUrl } });
      for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
        await tx.workingHours.upsert({ where: { barberId_dayOfWeek: { barberId: barber.id, dayOfWeek } },
          update: { breakStart: null, breakEnd: null },
          create: { barberId: barber.id, dayOfWeek, startTime: "08:00", endTime: dayOfWeek === 6 ? "18:00" : "20:00",
            breakStart: null, breakEnd: null, isDayOff: dayOfWeek === 0 } });
      }
    }
    const client = await tx.user.upsert({ where: { email: "cliente@minimal.test" }, update: {},
      create: { email: "cliente@minimal.test", name: "Cliente de teste", role: "CLIENT", passwordHash } });
    for (const [sortOrder, [name, priceCents, durationMinutes, category]] of services.entries())
      await tx.service.upsert({ where: { name }, update: {}, create: { name, priceCents, durationMinutes, category, sortOrder } });
    const recurring: [string, number][] = [["Corte", 3000], ["Corte e Barba", 5000],
      ["Corte, Barba e Sobrancelha", 5500], ["Corte e Sobrancelha", 3800], ["Barba", 2000]];
    for (const [name, discountValue] of recurring) {
      const service = await tx.service.findUniqueOrThrow({ where: { name } });
      const title = `Seg a Qua · ${name}`;
      const data = { title, serviceId: service.id, discountType: "FIXED_PRICE" as const, discountValue,
        daysOfWeek: [1, 2, 3], isActive: true, showOnLanding: true,
        startsAt: new Date("2025-01-01T00:00:00Z"), endsAt: new Date("2099-12-31T23:59:59Z") };
      const existing = await tx.promotion.findFirst({ where: { title }, orderBy: { id: "asc" } });
      if (existing) await tx.promotion.update({ where: { id: existing.id }, data });
      else await tx.promotion.create({ data });
    }
    // Renamed in place (keeps the row id, client packages and history); `name` is the only unique key, there is no slug.
    const legacyCombo = await tx.package.findUnique({ where: { name: "4x Cortes e Barba" } });
    if (legacyCombo && !(await tx.package.findUnique({ where: { name: "Pacote 4 Cortes e Barba" } })))
      await tx.package.update({ where: { id: legacyCombo.id }, data: { name: "Pacote 4 Cortes e Barba" } });
    const packages: [string, number, string][] = [
      ["Pacote 4 Cortes e Barba", 15000, "Corte e Barba"], ["Pacote 4 Cortes", 10000, "Corte"], ["Pacote 4 Barbas", 7000, "Barba"],
    ];
    for (const [name, priceCents, serviceName] of packages) {
      const service = await tx.service.findUniqueOrThrow({ where: { name: serviceName } });
      await tx.package.upsert({ where: { name }, update: {},
        create: { name, priceCents, serviceId: service.id, totalCredits: 4, validityDays: 30 } });
    }
    const pkg = await tx.package.findUniqueOrThrow({ where: { name: "Pacote 4 Cortes" } });
    const admin = await tx.user.findUniqueOrThrow({ where: { email: "thiago@minimal.test" } });
    // Stable ID ensures repeated seeds never replenish spent credits or extend validity.
    await tx.clientPackage.upsert({ where: { id: "demo-client-package" }, update: {}, create: {
      id: "demo-client-package", clientId: client.id, packageId: pkg.id, remainingCredits: 4, totalCredits: 4,
      expiresAt: new Date(Date.now() + 30 * 86400000), activatedByAdminId: admin.id,
      notes: "Pacote de demonstração local", usageLogs: { create: { delta: 4, reason: "Ativação presencial de demonstração", actorUserId: admin.id } },
    } });
  }, { timeout: 30000 });
  console.log("Seed complete: 18 services, 5 recurring promotions, 3 packages, 2 barbers, 1 test client.");
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
