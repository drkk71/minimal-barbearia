"use client";
import { useCallback, useEffect, useState } from "react";
import { addDays, localDayRange, zonedToUtc } from "@/lib/booking/time";
import { localDate, money } from "@/components/booking/client-api";
import { Button, Editor, Sheet, request, text, type Field } from "./controls";
import { Schedule } from "./Schedule";
import { Admin } from "./Admin";
import { AgendaCalendarView, actionLabel, statuses, transitions, weekStartOf, type CalDensity, type Visit } from "./AgendaCalendarView";
import { GoogleCalendarCard, useGoogleCalendarReturn } from "./GoogleCalendarCard";
import s from "./panel.module.css";
export type Barber = { id: string; displayName: string; isActive: boolean };
type Service = { serviceId: string; name: string; priceCents: number };
type View = "list" | "calendar";
type CalMode = "day" | "week";
const VIEW_KEY = "minimal.painel.view.v1";
function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className={s.seg} role="radiogroup" aria-label={label}>{options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>{l}</button>)}</div>;
}
export function Panel({ role, name, ownId, barbers }: { role: "ADMIN" | "BARBER"; name: string; ownId: string; barbers: Barber[] }) {
  const admin = role === "ADMIN";
  const [tab, setTab] = useState("Minha Agenda"), [date, setDate] = useState(localDate()), [barberId, setBarberId] = useState(ownId);
  const [visits, setVisits] = useState<Visit[]>([]), [services, setServices] = useState<Service[]>([]), [error, setError] = useState(""), [notice, setNotice] = useState(""), [loading, setLoading] = useState(true), [busy, setBusy] = useState("");
  const [view, setView] = useState<View>("list"), [calMode, setCalMode] = useState<CalMode>("day"), [density, setDensity] = useState<CalDensity>("compact"), [loadedRange, setLoadedRange] = useState("");
  const [walkIn, setWalkIn] = useState<{ date: string; time: string } | null>(null), [googleOpen, setGoogleOpen] = useState(false);
  const [flash, dismissFlash] = useGoogleCalendarReturn();
  const agenda = tab === "Minha Agenda" || tab === "Agenda Unificada";
  const weekly = view === "calendar" && calMode === "week";
  const fromDay = weekly ? weekStartOf(date) : date, toDay = weekly ? addDays(fromDay, 6) : date;
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(VIEW_KEY) ?? "null") as { view?: View; mode?: CalMode; density?: CalDensity } | null; if (saved?.view === "calendar") setView("calendar"); if (saved?.mode === "week") setCalMode("week"); if (saved?.density === "detailed") setDensity("detailed"); } catch { /* private mode */ } }, []);
  // Compacto is the default (whole 08:00–20:00 day on one screen); only an explicit "Detalhado" is remembered as such.
  function remember(nextView: View, nextMode: CalMode, nextDensity: CalDensity = density) { setView(nextView); setCalMode(nextMode); setDensity(nextDensity); try { localStorage.setItem(VIEW_KEY, JSON.stringify({ view: nextView, mode: nextMode, density: nextDensity })); } catch { /* private mode */ } }
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ from: localDayRange(fromDay).start.toISOString(), to: localDayRange(toDay).end.toISOString() });
      const id = tab === "Minha Agenda" ? ownId : barberId;
      if (id) params.set("barberId", id);
      const result = await request<{ appointments: Visit[] }>(`/api/appointments?${params}`, "GET", undefined, signal);
      setVisits(result.appointments); setLoadedRange(`${fromDay}|${toDay}`);
    } catch (e) { if (!signal?.aborted) setError(e instanceof Error ? e.message : "Falha ao carregar agenda."); } finally { if (!signal?.aborted) setLoading(false); }
  }, [fromDay, toDay, barberId, tab, ownId]);
  useEffect(() => { if (!agenda) return; const ctrl = new AbortController(); void load(ctrl.signal); return () => ctrl.abort(); }, [load, agenda]);
  useEffect(() => { request<{ services: Service[] }>("/api/services").then(r => setServices(r.services)).catch(e => setError(e.message)); }, []);
  async function status(visit: Visit, next: string) {
    setBusy(visit.id); setError("");
    try { await request(`/api/appointments/${visit.id}/status`, "PATCH", { status: next }); setNotice(`Atendimento: ${statuses[next]}.`); await load(); return true; } catch (e) { setError(e instanceof Error ? e.message : "Falha ao atualizar."); return false; } finally { setBusy(""); }
  }
  const next = visits.find(v => v.status === "IN_PROGRESS") ?? visits.find(v => v.status === "CONFIRMED" && Date.parse(v.endAt) >= Date.now());
  function visitRow(v: Visit, featured = false) {
    return <article key={v.id} className={featured ? s.next : s.row} aria-label={`Atendimento de ${v.client?.name ?? v.guestName}`}>
      <div>{featured && <p className={s.eyebrow}>Próximo cliente / cadeira reservada</p>}<time className={s.time} dateTime={v.startAt}>{new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(v.startAt))}</time><h3>{v.client?.name ?? v.guestName}</h3><p>{v.services.map(i => i.serviceNameSnapshot).join(" + ")}</p><p className={s.muted}>{v.barber.displayName} · {v.client?.phone ?? v.guestPhone ?? "Telefone não informado"} · {money(v.totalPriceCents)}{v.clientPackageId && " + crédito de pacote"}</p><p className={s.status} data-status={v.status}>{statuses[v.status]}</p></div>
      <div className={s.actions}>{(transitions[v.status] ?? []).map(t => <Button key={t} busy={busy === v.id} className={t === "IN_PROGRESS" ? s.primary : t === "CANCELLED" ? s.danger : undefined} onClick={() => status(v, t)}>{actionLabel(t)}</Button>)}</div>
    </article>;
  }
  const bookingFields: Field[] = [text("guestName", "Nome do cliente"), { ...text("guestPhone", "Telefone"), type: "tel" }, { key: "date", label: "Data do encaixe", type: "date", required: true }, { key: "time", label: "Hora do encaixe", type: "time", required: true }, ...(admin ? [{ key: "barberId", label: "Barbeiro do encaixe", required: true, options: barbers.filter(b => b.isActive).map(b => ({ value: b.id, label: b.displayName })) }] : [])];
  const step = weekly ? 7 : 1;
  const rangeLabel = weekly ? `${fromDay.split("-").reverse().slice(0, 2).join("/")} – ${toDay.split("-").reverse().slice(0, 2).join("/")}` : "";
  return <><p className={s.eyebrow}>Seu dia na Minimal</p><h1>Bom trabalho, {name.split(" ")[0]}.</h1><p className={s.muted}>{admin ? "Agenda, equipe e operação em um só lugar." : "Sua cadeira, seus clientes, seu tempo."}</p>
    <nav className={s.tabs} aria-label="Seções do painel">{["Minha Agenda", ...(admin ? ["Agenda Unificada", "Horários & Escalas", "Serviços", "Promoções", "Pacotes & Créditos", "Equipe & Config", "Resumo Operacional"] : ["Meus Horários"])].map(t => <Button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setError(""); setNotice(""); if (t === "Agenda Unificada") setBarberId(""); }}>{t}</Button>)}</nav>
    {flash && <div role="status" className={s.gcalFlash} data-tone={flash.tone}><span>{flash.text}</span><span className={s.actions}><Button onClick={() => { setGoogleOpen(true); dismissFlash(); }}>Ver Google Agenda</Button><Button aria-label="Dispensar aviso" onClick={dismissFlash}>✕</Button></span></div>}
    {notice && <p role="status" className={s.notice}>{notice}</p>}{error && <div role="alert" className={s.error}>{error} <Button onClick={() => load()}>Tentar novamente</Button></div>}
    {agenda ? <section aria-label={tab}><h2>{tab}</h2>
      <div className={s.agendaBar}>
        <Segmented label="Modo de exibição da agenda" value={view} options={[["list", "Lista"], ["calendar", "Calendário"]]} onChange={v => remember(v, calMode)} />
        {view === "calendar" && <Segmented label="Intervalo do calendário" value={calMode} options={[["day", "Dia"], ["week", "Semana"]]} onChange={m => remember(view, m)} />}
        {view === "calendar" && <div className={s.densitySeg}><Segmented label="Escala do calendário" value={density} options={[["compact", "Compacto"], ["detailed", "Detalhado"]]} onChange={d => remember(view, calMode, d)} /></div>}
        <button type="button" className={s.googlePill} onClick={() => setGoogleOpen(true)}><span aria-hidden className={s.googleDot} />Google Agenda</button>
      </div>
      <div className={s.toolbar}><label>Data da agenda<input type="date" required value={date} onChange={e => { if (e.target.value) setDate(e.target.value); }} /></label><div className={s.dateNav}><Button onClick={() => setDate(addDays(date, -step))}>{weekly ? "Semana anterior" : "Dia anterior"}</Button><Button onClick={() => setDate(localDate())}>Hoje</Button><Button onClick={() => setDate(addDays(date, step))}>{weekly ? "Próxima semana" : "Próximo dia"}</Button></div>{admin && tab === "Agenda Unificada" && <label>Filtrar barbeiro<select value={barberId} onChange={e => setBarberId(e.target.value)}><option value="">Todos os barbeiros</option>{barbers.map(b => <option key={b.id} value={b.id}>{b.displayName}</option>)}</select></label>}
        <Button className={s.primary} onClick={() => setWalkIn({ date, time: "08:00" })}>+ Encaixe Manual</Button>
      </div>
      {view === "calendar" ? <>
        <p className={s.muted}>{weekly ? `Semana ${rangeLabel} · ` : ""}{visits.filter(v => v.status !== "CANCELLED").length} atendimento(s) · horários de São Paulo · toque num horário livre para encaixar</p>
        <AgendaCalendarView visits={visits} loadedRange={loadedRange} date={date} mode={calMode} density={density} unified={tab === "Agenda Unificada"} barbers={barbers} busy={busy} loading={loading} onStatus={status} onSlot={(d, t) => setWalkIn({ date: d, time: t })} onPickDay={d => { setDate(d); remember("calendar", "day"); }} />
      </> : loading ? <p role="status" className={s.notice}>Carregando agenda…</p> : <>{next && visitRow(next, true)}<p className={s.muted}>{visits.length} atendimento(s) · horários de São Paulo</p>{visits.filter(v => v.id !== next?.id).map(v => visitRow(v))}{!visits.length && <p className={s.notice}>Nenhum atendimento nesta data. Você pode registrar um encaixe no balcão.</p>}</>}
      <Sheet open={!!walkIn} title="+ Encaixe Manual" eyebrow={walkIn ? `${walkIn.date.split("-").reverse().join("/")} · ${walkIn.time}` : undefined} onClose={() => setWalkIn(null)}>
        {walkIn && <WalkIn key={`${walkIn.date}-${walkIn.time}`} fields={bookingFields} services={services} date={walkIn.date} time={walkIn.time} barberId={(tab === "Agenda Unificada" && barberId) || ownId || barbers.find(b => b.isActive)?.id || ""} onSave={async values => { await request("/api/appointments", "POST", values); setWalkIn(null); setNotice("Encaixe registrado na agenda."); await load(); }} />}
      </Sheet>
    </section> : tab === "Meus Horários" || tab === "Horários & Escalas" ? <><Schedule ownId={ownId} barbers={barbers} admin={admin} /><div className={s.section}><GoogleCalendarCard barbers={barbers} ownId={ownId} admin={admin} /></div></> : admin ? <Admin key={tab} tab={tab} /> : null}
    <Sheet open={googleOpen} title="Google Agenda" eyebrow="Integração" onClose={() => setGoogleOpen(false)}><GoogleCalendarCard barbers={barbers} ownId={ownId} admin={admin} compact /></Sheet>
  </>;
}
function WalkIn({ fields, services, date, time, barberId, onSave }: { fields: Field[]; services: Service[]; date: string; time: string; barberId: string; onSave: (body: unknown) => Promise<void> }) {
  const [ids, setIds] = useState<string[]>([]);
  return <><fieldset className={s.section}><legend>Serviços do encaixe</legend>{services.map(service => <label className={s.check} key={service.serviceId}><input type="checkbox" checked={ids.includes(service.serviceId)} onChange={e => setIds(e.target.checked ? [...ids, service.serviceId] : ids.filter(id => id !== service.serviceId))} />{service.name} · {money(service.priceCents)}</label>)}</fieldset><Editor title="Registrar encaixe" fields={fields} initial={{ date, time, barberId }} submit="Registrar encaixe" onSave={async v => { if (!ids.length) throw new Error("Escolha pelo menos um serviço."); await onSave({ barberId: v.barberId, serviceIds: ids, guestName: v.guestName, guestPhone: v.guestPhone, startAt: zonedToUtc(String(v.date), String(v.time)).toISOString() }); }} /></>;
}
