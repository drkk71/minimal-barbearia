"use client";

import { useId, useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { api, ApiError, currentUser, errorMessage, type SessionUser } from "./client-api";
import s from "./booking.module.css";

/**
 * Real sign-in / sign-up (Auth.js credentials + POST /api/auth/register), used inside the booking sheet and on /entrar.
 * Never leaves the page: the caller keeps the chosen service, date and time and decides what happens after login.
 */
export function AuthPanel({ googleEnabled, callbackUrl, labels, onAuthenticated }: {
  googleEnabled: boolean; callbackUrl: string;
  labels: { login: string; register: string };
  onAuthenticated: (user: SessionUser) => void | Promise<void>;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const switchTo = (next: boolean) => { setRegister(next); setError(""); setFields({}); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(""); setFields({});
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase(), password = String(form.get("password") ?? "");
    try {
      if (register) await api("/api/auth/register", { name: String(form.get("name") ?? "").trim(), phone: String(form.get("phone") ?? "").trim(), email, password });
      const result = await signIn("credentials", { email, password, redirect: false });
      if (!result || result.error) {
        setError(register ? "Conta criada. Entre com seu e-mail e senha para continuar." : "E-mail ou senha incorretos. Confira e tente novamente.");
        if (register) setRegister(false);
        return;
      }
      const user = await currentUser();
      if (!user) { setError("Não foi possível confirmar seu acesso. Tente novamente."); return; }
      await onAuthenticated(user);
    } catch (e) {
      if (e instanceof ApiError && e.issues.length) setFields(Object.fromEntries(e.issues.map((i) => [i.path, i.message])));
      setError(e instanceof ApiError && e.code === "EMAIL_EXISTS" ? "Este e-mail já tem conta. Use “Entrar com e-mail”." : errorMessage(e));
    } finally { setBusy(false); }
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => <div className={s.field}>
    <label htmlFor={`${uid}-${name}`}>{label}</label>
    <input id={`${uid}-${name}`} name={name} required aria-invalid={!!fields[name]} aria-describedby={fields[name] ? `${uid}-${name}-error` : undefined} {...props} />
    {fields[name] && <span id={`${uid}-${name}-error`} className={s.fieldError}>{fields[name]}</span>}
  </div>;

  return <section aria-label="Acesso à conta">
    {googleEnabled && <button type="button" className={`${s.primary} ${s.wide}`} disabled={busy} onClick={async () => {
      setBusy(true); setError("");
      try { await signIn("google", { callbackUrl }); } catch { setError("Não foi possível abrir o Google. Use seu e-mail."); setBusy(false); }
    }}>Continuar com Google</button>}
    <div className={s.authTabs} role="tablist" aria-label="Forma de acesso">
      <button type="button" role="tab" aria-selected={!register} aria-controls={`${uid}-form`} disabled={busy} onClick={() => switchTo(false)}>Entrar com e-mail</button>
      <button type="button" role="tab" aria-selected={register} aria-controls={`${uid}-form`} disabled={busy} onClick={() => switchTo(true)}>Criar conta rápida</button>
    </div>
    {error && <div className={s.authError} role="alert">{error}</div>}
    <form id={`${uid}-form`} onSubmit={submit} aria-busy={busy}>
      <div className={s.formGrid}>
        {register && <>
          {field("name", "Nome completo", { autoComplete: "name", minLength: 2, maxLength: 120 })}
          {field("phone", "Celular com DDD", { type: "tel", autoComplete: "tel", inputMode: "tel", minLength: 10, maxLength: 30, placeholder: "(35) 99999-0000" })}
        </>}
        {field("email", "E-mail", { type: "email", autoComplete: "email", maxLength: 254, placeholder: "voce@exemplo.com" })}
        {field("password", register ? "Criar senha" : "Senha", { type: "password", autoComplete: register ? "new-password" : "current-password", minLength: register ? 8 : 1, maxLength: register ? 72 : 128, placeholder: register ? "Mínimo 8 caracteres" : "Sua senha" })}
        <button className={`${s.primary} ${s.full}`} type="submit" disabled={busy}>{busy && <span className={s.spinner} aria-hidden="true" />}{busy ? "Aguarde…" : register ? labels.register : labels.login}</button>
      </div>
    </form>
  </section>;
}
