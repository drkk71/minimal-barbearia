import { auth, isGoogleAuthConfigured } from "@/auth";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { ConversionShell } from "@/components/booking/ConversionShell";
import s from "@/components/booking/conversion.module.css";
export const metadata = { title: "Entrar | Minimal Barbearia" };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl && /^\/(?:agendar|minha-conta|painel)(?:\?[^\\\r\n]*)?$/.test(params.callbackUrl) ? params.callbackUrl : "/minha-conta";
  if ((await auth())?.user) redirect(callbackUrl);
  return <ConversionShell><p className={s.eyebrow}>Sua conta · Minimal Barbearia</p><h1 className={s.title}>Seu cuidado, no seu tempo.</h1><p className={s.subtitle}>Entre para acompanhar seus horários e créditos de pacote.</p><div className={s.panel}><AuthForm googleConfigured={isGoogleAuthConfigured} callbackUrl={callbackUrl} /></div><a className={s.button} href="/agendar">Escolher serviços e horários</a></ConversionShell>;
}
