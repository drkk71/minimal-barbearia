"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { api, ApiError, errorMessage } from "@/components/booking/client-api";
import s from "@/components/booking/conversion.module.css";

export function AuthForm({ googleConfigured, callbackUrl, onSuccess }: {
  googleConfigured: boolean; callbackUrl: string; onSuccess?: () => void | Promise<void>;
}) {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setFields({});
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase(), password = String(form.get("password"));
    try {
      if (register) await api("/api/auth/register", { name: form.get("name"), phone: form.get("phone"), email, password });
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) { setError(register ? "Conta criada. Entre com seu e-mail e senha para continuar." : "E-mail ou senha incorretos. Confira e tente novamente."); return; }
      if (onSuccess) await onSuccess(); else window.location.assign(callbackUrl);
    } catch (error) {
      setError(errorMessage(error));
      if (error instanceof ApiError) setFields(Object.fromEntries(error.issues.map((i) => [i.path, i.message])));
    } finally { setBusy(false); }
  }
  return <section aria-label="Acesso à conta">
    <div className={s.filters} aria-label="Escolher acesso">
      <button type="button" className={s.chip} aria-pressed={!register} disabled={busy} onClick={() => { setRegister(false); setError(""); setFields({}); }}>Entrar</button>
      <button type="button" className={s.chip} aria-pressed={register} disabled={busy} onClick={() => { setRegister(true); setError(""); setFields({}); }}>Criar conta</button>
    </div>
    <form onSubmit={submit} aria-busy={busy}>
      {register && <><label className={s.field}>Nome<input className={s.input} name="name" autoComplete="name" required minLength={2} maxLength={120} aria-invalid={!!fields.name} aria-describedby={fields.name ? "name-error" : undefined} />{fields.name && <span id="name-error" className={s.error}>{fields.name}</span>}</label>
        <label className={s.field}>Telefone<input className={s.input} name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={30} placeholder="(35) 99999-9999" aria-invalid={!!fields.phone} aria-describedby={fields.phone ? "phone-error" : undefined} />{fields.phone && <span id="phone-error" className={s.error}>{fields.phone}</span>}</label></>}
      <label className={s.field}>E-mail<input className={s.input} name="email" type="email" autoComplete="email" required maxLength={254} aria-invalid={!!fields.email} aria-describedby={fields.email ? "email-error" : undefined} />{fields.email && <span id="email-error" className={s.error}>{fields.email}</span>}</label>
      <label className={s.field}>Senha<input className={s.input} aria-label="Senha" name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 8 : 1} maxLength={register ? 72 : 128} aria-invalid={!!fields.password} aria-describedby={fields.password ? "password-error" : register ? "password-hint" : undefined} />{fields.password && <span id="password-error" className={s.error}>{fields.password}</span>}{register && <span id="password-hint" className={s.meta}>Pelo menos 8 caracteres.</span>}</label>
      {error && <p role="alert" className={`${s.notice} ${s.error}`}>{error}</p>}
      <button className={s.primary} disabled={busy} type="submit">{busy && <span className={s.spinner} aria-hidden="true" />}{busy ? "Aguarde…" : register ? "Criar conta e continuar" : "Entrar e continuar"}</button>
    </form>
    <button type="button" className={`${s.button} ${s.google}`} disabled={!googleConfigured || busy} onClick={async () => {
      setBusy(true); setError("");
      try { await signIn("google", { callbackUrl }); } catch { setError("Não foi possível abrir o Google. Tente entrar com e-mail."); setBusy(false); }
    }}>Continuar com Google</button>
    {!googleConfigured && <p className={s.meta}>O acesso com Google ainda não está disponível. Use e-mail e senha para continuar.</p>}
  </section>;
}
