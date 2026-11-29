"use client";
import { useCallback, useEffect, useState } from "react";
import { Button } from "./controls";
import type { Barber } from "./Panel";
import s from "./panel.module.css";

type GBarber = { id: string; name: string; slug: string; connected: boolean; email: string | null; calendarId: string | null; lastError: string | null };
type GStatus = { configured: boolean; callbackUrl: string; barbers: GBarber[] };
export type GoogleFlash = { tone: "ok" | "warn" | "error"; text: string };

const photos: Record<string, string> = { thiago: "/images/v2/thiago-studio-color.png", gustavo: "/images/v2/gustavo-studio-color.png" };
const photoFor = (b: { slug?: string; name: string }) => Object.entries(photos).find(([key]) => `${b.slug ?? ""} ${b.name}`.toLowerCase().includes(key))?.[1];
const flashes: Record<string, GoogleFlash> = {
  connected: { tone: "ok", text: "Google Agenda conectado. As próximas reservas entram sozinhas na agenda do barbeiro." },
  error: { tone: "error", text: "Não foi possível conectar ao Google Agenda. Tente novamente em instantes." },
  not_configured: { tone: "warn", text: "O Google Agenda ainda não foi ativado no servidor. Veja os passos no cartão Google Agenda." },
};

/** Reads `?googleCalendar=connected|error|not_configured` once after the OAuth return and cleans the URL. */
export function useGoogleCalendarReturn() {
  const [flash, setFlash] = useState<GoogleFlash | null>(null);
  useEffect(() => {
    const url = new URL(window.location.href), value = url.searchParams.get("googleCalendar");
    if (!value) return;
    setFlash(flashes[value] ?? flashes.error);
    url.searchParams.delete("googleCalendar"); url.searchParams.delete("reason");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);
  return [flash, () => setFlash(null)] as const;
}

/** Google Agenda connection per barber. Resilient: if the status route is not deployed yet, it shows the "ready to activate" guide. */
export function GoogleCalendarCard({ barbers, ownId, admin, compact = false }: { barbers: Barber[]; ownId: string; admin: boolean; compact?: boolean }) {
  const [status, setStatus] = useState<GStatus | null>(null), [offline, setOffline] = useState(false), [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(""), [message, setMessage] = useState<GoogleFlash | null>(null), [copied, setCopied] = useState(false);
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    const fallback = (): GStatus => ({ configured: false, callbackUrl: `${window.location.origin}/api/google-calendar/callback`, barbers: barbers.filter(b => admin || b.id === ownId).map(b => ({ id: b.id, name: b.displayName, slug: "", connected: false, email: null, calendarId: null, lastError: null })) });
    try {
      const response = await fetch("/api/google-calendar/status", { cache: "no-store", signal });
      const data = response.ok && response.headers.get("content-type")?.includes("json") ? await response.json() as Partial<GStatus> : null;
      if (!data || !Array.isArray(data.barbers)) { setStatus(fallback()); setOffline(true); }
      else { setStatus({ configured: !!data.configured, callbackUrl: data.callbackUrl || fallback().callbackUrl, barbers: data.barbers }); setOffline(false); }
    } catch { if (!signal?.aborted) { setStatus(fallback()); setOffline(true); } }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [barbers, admin, ownId]);
  useEffect(() => { const c = new AbortController(); void load(c.signal); return () => c.abort(); }, [load]);

  async function act(barber: GBarber, action: "sync" | "disconnect") {
    setBusy(`${action}-${barber.id}`); setMessage(null);
    try {
      const response = await fetch(`/api/google-calendar/${action}`, { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ barberId: barber.id }) });
      const data = await response.json().catch(() => ({})) as { synced?: number; failed?: number; error?: { message?: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Não foi possível concluir agora.");
      setMessage(action === "sync"
        ? { tone: data.failed ? "warn" : "ok", text: typeof data.synced === "number" ? `${data.synced} reserva(s) enviada(s) para a agenda de ${barber.name}${data.failed ? ` · ${data.failed} com falha` : ""}.` : `Agenda de ${barber.name} sincronizada.` }
        : { tone: "ok", text: `Google Agenda de ${barber.name} desconectado. As reservas continuam normais aqui no painel.` });
      await load();
    } catch (e) { setMessage({ tone: "error", text: e instanceof Error ? e.message : "Não foi possível concluir agora." }); } finally { setBusy(""); }
  }
  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); } catch { const field = document.getElementById("gcal-callback") as HTMLInputElement | null; field?.select(); document.execCommand?.("copy"); }
    setCopied(true); setTimeout(() => setCopied(false), 2200);
  }

  const list = status ? (admin ? status.barbers : status.barbers.filter(b => b.id === ownId).concat(status.barbers.some(b => b.id === ownId) ? [] : status.barbers)) : [];
  return <section className={s.gcal} data-compact={compact || undefined} aria-label="Google Agenda" aria-busy={loading || undefined}>
    {!compact && <header className={s.gcalHead}>
      <span className={s.gcalIcon} aria-hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4" strokeLinecap="round" /><path d="M8.5 14.5l2.2 2.2 4.8-4.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
      <div><p className={s.eyebrow}>Integração</p><h3>Google Agenda</h3><p className={s.muted}>Cada reserva aparece no celular do barbeiro, com lembrete 15 min antes.</p></div>
      {status && <span className={s.gcalState} data-on={status.configured || undefined}>{status.configured ? "Disponível" : "Pronto para ativar"}</span>}
    </header>}
    {message && <p role="status" className={s.gcalFlash} data-tone={message.tone}>{message.text}</p>}
    {loading && !status ? <p role="status" className={s.muted}>Verificando conexão…</p> : status && <>
      <ul className={s.gcalList}>{list.map(b => { const photo = photoFor(b); return <li key={b.id} className={s.gcalRow}>
        <span className={s.gcalAvatar}>{photo
          ? /* eslint-disable-next-line @next/next/no-img-element -- 48px portrait thumbnail with reserved size. */ <img src={photo} alt="" width={48} height={48} loading="lazy" />
          : <span aria-hidden>{b.name.slice(0, 1)}</span>}</span>
        <div className={s.gcalInfo}>
          <strong>{b.name}</strong>
          {b.connected ? <><span className={s.gcalBadge}>● Conectado</span><span className={s.muted}>{b.email ?? b.calendarId ?? "Agenda principal"}</span></>
            : <span className={s.muted}>{status.configured ? "Ainda não conectado" : "Aguardando ativação"}</span>}
          {b.lastError && <span className={s.gcalError}>{b.lastError}</span>}
        </div>
        <div className={s.gcalActions}>{b.connected ? <>
          <Button className={s.primary} busy={busy === `sync-${b.id}`} disabled={!!busy} onClick={() => act(b, "sync")}>Sincronizar agora</Button>
          <Button className={s.danger} busy={busy === `disconnect-${b.id}`} disabled={!!busy} onClick={() => act(b, "disconnect")}>Desconectar</Button>
        </> : status.configured ? <a className={s.gcalConnect} href={`/api/google-calendar/connect?barberId=${encodeURIComponent(b.id)}`}>Conectar Google Agenda</a> : null}</div>
      </li>; })}</ul>
      {!status.configured && <div className={s.gcalSetup}>
        <p>Para ativar, crie um cliente OAuth no Google Cloud Console e cole esta URL em <em>URIs de redirecionamento autorizados</em>.</p>
        <p className={s.muted}>Depois, informe as credenciais do Google no servidor — os botões de conexão aparecem aqui sozinhos.</p>
        <div className={s.gcalCopy}><input id="gcal-callback" readOnly value={status.callbackUrl} aria-label="URL de redirecionamento do Google" onFocus={e => e.currentTarget.select()} /><Button onClick={() => copy(status.callbackUrl)}>{copied ? "Copiada ✓" : "Copiar URL"}</Button></div>
        {offline && <p className={s.muted}>Status da integração indisponível no momento — exibindo o guia de ativação.</p>}
      </div>}
    </>}
  </section>;
}
