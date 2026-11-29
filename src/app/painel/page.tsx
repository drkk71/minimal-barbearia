import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Panel } from "@/components/painel/Panel";
import { PanelShell } from "@/components/painel/PanelShell";
import s from "@/components/painel/panel.module.css";

export const metadata = { title: "Painel da equipe | Minimal Barbearia" };
export const dynamic = "force-dynamic";

export default async function PanelPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar?callbackUrl=/painel");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, role: true, barberProfile: { select: { id: true, displayName: true, isActive: true } } } });
  if (!user) redirect("/entrar?callbackUrl=/painel");
  if (user.role === "CLIENT") return <PanelShell><section className={s.denied}><p className={s.eyebrow}>Área da equipe</p><h1>Acesso restrito à equipe</h1><p className={s.muted}>Agende sua visita ou acompanhe seus horários pela sua conta.</p><nav aria-label="Atalhos do cliente"><a href="/agendar">Agendar meu horário</a><a href="/minha-conta">Minha conta</a></nav></section></PanelShell>;
  const barbers = user.role === "ADMIN" ? await prisma.barberProfile.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, displayName: true, isActive: true } }) : user.barberProfile ? [user.barberProfile] : [];
  return <PanelShell><Panel role={user.role} name={user.name || "Equipe"} ownId={user.barberProfile?.id ?? ""} barbers={barbers} /></PanelShell>;
}
