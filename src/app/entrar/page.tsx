import { auth, isGoogleAuthConfigured } from "@/auth";
import { redirect } from "next/navigation";
import { ConversionShell } from "@/components/booking/ConversionShell";
import { LoginCard } from "@/components/booking/LoginCard";
import { postLoginTarget } from "@/components/booking/client-api";
import b from "@/components/booking/booking.module.css";
import s from "@/components/booking/conversion.module.css";

export const metadata = { title: "Entrar | Minimal Barbearia" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const params = await searchParams;
  const explicit = !!params.callbackUrl && /^\/(?:agendar|minha-conta|painel)(?:\?[^\\\r\n]*)?$/.test(params.callbackUrl);
  const callbackUrl = explicit ? params.callbackUrl! : "/minha-conta";
  const user = (await auth())?.user;
  if (user) redirect(postLoginTarget(user.role, explicit ? callbackUrl : ""));
  return <ConversionShell accountHref="/agendar" accountLabel="Agendar">
    <section className={s.hero}>
      <p className={b.eyebrow}>Sua conta · Minimal Barbearia</p>
      <h1>Bom ter você <em>aqui.</em></h1>
      <p className={s.lead}>Entre para acompanhar seus horários, remarcar com um toque e usar seus créditos de pacote.</p>
    </section>
    <div className={s.card}><LoginCard googleEnabled={isGoogleAuthConfigured} callbackUrl={callbackUrl} explicit={explicit} /></div>
    <div className={s.below}><a href="/agendar">Escolher serviço e horário</a></div>
  </ConversionShell>;
}
