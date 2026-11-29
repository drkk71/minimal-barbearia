"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { addDays, localDayRange, zonedToUtc } from "@/lib/booking/time";
import { localDate, money } from "@/components/booking/client-api";
import { Button, Editor, Sheet, request, text, type Field } from "./controls";
import { Schedule } from "./Schedule";
import { Admin } from "./Admin";
import { AgendaCalendarView, VisitSheet, actionLabel, actionTone, clientName, phoneOf, statuses, telHref, transitions, weekStartOf, type CalDensity, type Visit } from "./AgendaCalendarView";
import { GoogleCalendarCard, useGoogleCalendarReturn } from "./GoogleCalendarCard";
import s from "./panel.module.css";
export type Barber = { id: string; displayName: string; isActive: boolean };
type Service = { serviceId: string; name: string; priceCents: number };
type View = "list" | "calendar";
type CalMode = "day" | "week";
const VIEW_KEY = "minimal.painel.view.v1";
const ACTIVE = new Set(["CONFIRMED", "IN_PROGRESS", "COMPLETED"]);
const clock = (iso: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const fmtDay = (date: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opts }).format(new Date(`${date}T12:00:00Z`)).replace(/\./g, "");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
function Segmented<T extends string>({ label, value, options, onChange, quiet }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; quiet?: boolean }) {
  return <div className={s.seg} data-quiet={quiet || undefined} role="radiogroup" aria-label={label}>{options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>{l}</button>)}</div>;
}
export function Panel({ role, name, ownId, barbers }: { role: "ADMIN" | "BARBER"; name: string; ownId: string; barbers: Barber[] }) {
  const admin = role === "ADMIN";
  const [tab, setTab] = useState("Minha Agenda"), [date, setDate] = useState(localDate()), [barberId, setBarberId] = useState(ownId);
  const [visits, setVisits] = useState<Visit[]>([]), [services, setServices] = useState<Service[]>([]), [error, setError] = useState(""), [notice, setNotice] = useState(""), [loading, setLoading] = useState(true), [busy, setBusy] = useState("");
  const [view, setView] = useState<View>("list"), [calMode, setCalMode] = useState<CalMode>("day"), [density, setDensity] = useState<CalDensity>("compact"), [loadedRange, setLoadedRange] = useState("");
  const [walkIn, setWalkIn] = useState<{ date: string; time: string } | null>(null), [googleOpen, setGoogleOpen] = useState(false), [selectedId, setSelectedId] = useState("");
  const [flash, dismissFlash] = useGoogleCalendarReturn();
  const dateInput = useRef<HTMLInputElement>(null);
  const agenda = tab === "Minha Agenda" || tab === "Agenda Unificada", unified = tab === "Agenda Unificada";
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

  // Live summary straight from the visits already loaded for the period on screen — no extra request.
  const ordered = [...visits].sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
  const next = ordered.find(v => v.status === "IN_PROGRESS") ?? ordered.find(v => v.status === "CONFIRMED" && Date.parse(v.endAt) >= Date.now());
  const live = visits.filter(v => ACTIVE.has(v.status)), done = live.filter(v => v.status === "COMPLETED");
  const revenue = live.reduce((sum, v) => sum + v.totalPriceCents, 0), doneRevenue = done.reduce((sum, v) => sum + v.totalPriceCents, 0);
  const today = localDate(), period = weekly ? "na semana" : date === today ? "hoje" : "no dia";
  const selected = visits.find(v => v.id === selectedId);

  function visitRow(v: Visit, featured = false) {
    const phone = phoneOf(v), steps = transitions[v.status] ?? [];
    return <article key={v.id} className={featured ? `${s.visit} ${s.next}` : s.visit} data-status={v.status} aria-label={`Atendimento de ${clientName(v)}`}>
      <div className={s.rowTime}><time className={s.time} dateTime={v.startAt}>{clock(v.startAt)}</time><span>até {clock(v.endAt)}</span></div>
      <div className={s.rowBody}>
        {featured && <p className={s.eyebrow}>Próximo cliente / cadeira reservada</p>}
        <div className={s.rowHead}><h3>{clientName(v)}</h3><p className={s.status} data-status={v.status}>{statuses[v.status]}</p></div>
        <p className={s.rowService}>{v.services.map(i => i.serviceNameSnapshot).join(" + ")}</p>
        <p className={s.rowMeta}>{phone ? <a className={s.tel} href={telHref(phone)} aria-label={`Ligar para ${clientName(v)}: ${phone}`}>{phone}</a> : <span>Telefone não informado</span>}<span className={s.number}>{money(v.totalPriceCents)}{v.clientPackageId && " + crédito de pacote"}</span><span>{v.barber.displayName}</span></p>
      </div>
      {steps.length > 0 && <div className={s.actions}>{steps.map(t => <Button key={t} busy={busy === v.id} className={actionTone(v.status, t)} onClick={() => status(v, t)}>{actionLabel(t)}</Button>)}</div>}
    </article>;
  }
  const bookingFields: Field[] = [text("guestName", "Nome do cliente"), { ...text("guestPhone", "Telefone"), type: "tel" }, { key: "date", label: "Data do encaixe", type: "date", required: true }, { key: "time", label: "Hora do encaixe", type: "time", required: true }, ...(admin ? [{ key: "barberId", label: "Barbeiro do encaixe", required: true, options: barbers.filter(b => b.isActive).map(b => ({ value: b.id, label: b.displayName })) }] : [])];
  const step = weekly ? 7 : 1;
  const dayMonth = (d: string) => `${fmtDay(d, { day: "2-digit" })} ${fmtDay(d, { month: "short" })}`; // "02 nov"
  const periodText = weekly ? `${dayMonth(fromDay)} – ${dayMonth(addDays(fromDay, 5))}` : `${fmtDay(date, { weekday: "short" })} · ${dayMonth(date)}`;
  const openPicker = () => { const el = dateInput.current; if (!el) return; try { el.showPicker(); } catch { el.focus(); } };
  const count = visits.filter(v => v.status !== "CANCELLED").length;

  return <>
    <header className={s.hero} data-agenda={agenda || undefined}>
      <div className={s.heroTitle}><p className={s.eyebrow}>Seu dia na Minimal</p><h1>Bom trabalho, {name.split(" ")[0]}.</h1><p className={s.muted}>{admin ? "Agenda, equipe e operação em um só lugar." : "Sua cadeira, seus clientes, seu tempo."}</p></div>
      {agenda && <div className={s.kpis} role="group" aria-label={`Resumo ${period}`} aria-busy={loading || undefined}>
        <div className={s.kpi}><span className={s.kpiLabel}>Atendimentos</span><strong className={s.kpiValue}>{loading ? "—" : live.length}<small> {period}</small></strong><span className={s.kpiSub}>{loading ? "Carregando…" : `${plural(done.length, "concluído", "concluídos")} · ${live.length - done.length} a atender`}</span></div>
        {next && !loading
          ? <button type="button" className={s.kpi} data-kind="next" data-live={next.status === "IN_PROGRESS" || undefined} onClick={() => setSelectedId(next.id)} aria-label={`Abrir ficha do próximo cliente: ${clock(next.startAt)}, ${clientName(next)}`}><span className={s.kpiLabel}><i aria-hidden />{next.status === "IN_PROGRESS" ? "Na cadeira agora" : "Próximo cliente"}</span><strong className={s.kpiValue}><span className={s.number}>{clock(next.startAt)}</span> · {clientName(next)}</strong><span className={s.kpiSub}>{next.services.map(i => i.serviceNameSnapshot).join(" + ")}{unified ? ` · ${next.barber.displayName.split(" ")[0]}` : ""}</span></button>
          : <div className={s.kpi} data-kind="next"><span className={s.kpiLabel}>Próximo cliente</span><strong className={s.kpiValue}>{loading ? "—" : "Agenda livre"}</strong><span className={s.kpiSub}>{loading ? "Carregando…" : "Nenhum cliente pendente no período"}</span></div>}
        <div className={s.kpi}><span className={s.kpiLabel}>Faturamento previsto</span><strong className={`${s.kpiValue} ${s.number}`}>{loading ? "—" : money(revenue)}</strong><span className={s.kpiSub}>{loading ? "Carregando…" : done.length ? `${money(doneRevenue)} concluídos` : "Pagamento presencial"}</span></div>
      </div>}
    </header>
    <nav className={s.tabs} aria-label="Seções do painel">{["Minha Agenda", ...(admin ? ["Agenda Unificada", "Horários & Escalas", "Serviços", "Promoções", "Pacotes & Créditos", "Equipe & Config", "Resumo Operacional"] : ["Meus Horários"])].map(t => <Button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setError(""); setNotice(""); if (t === "Agenda Unificada") setBarberId(""); }}>{t}</Button>)}</nav>
    {flash && <div role="status" className={s.gcalFlash} data-tone={flash.tone}><span>{flash.text}</span><span className={s.actions}><Button onClick={() => { setGoogleOpen(true); dismissFlash(); }}>Ver Google Agenda</Button><Button aria-label="Dispensar aviso" onClick={dismissFlash}>✕</Button></span></div>}
    {notice && <p role="status" className={s.notice}>{notice}</p>}{error && <div role="alert" className={s.error}>{error} <Button onClick={() => load()}>Tentar novamente</Button></div>}
    {agenda ? <section aria-labelledby="agenda-title" className={s.agenda}>
      <div className={s.agendaBar}>
        <div className={s.barRow}>
          <h2 id="agenda-title" className={s.agendaTitle}>{tab}</h2>
          <div className={s.period}>
            <Button className={s.navBtn} aria-label={weekly ? "Semana anterior" : "Dia anterior"} onClick={() => setDate(addDays(date, -step))}>‹</Button>
            <button type="button" className={s.periodLabel} onClick={openPicker} aria-label={`Escolher data · ${periodText}`}><span className={s.number}>{periodText}</span></button>
            <input ref={dateInput} className={s.srDate} type="date" tabIndex={-1} aria-label="Data da agenda" required value={date} onChange={e => { if (e.target.value) setDate(e.target.value); }} />
            <Button className={s.navBtn} aria-label={weekly ? "Próxima semana" : "Próximo dia"} onClick={() => setDate(addDays(date, step))}>›</Button>
          </div>
          <Button className={s.todayBtn} data-on={(weekly ? fromDay === weekStartOf(today) : date === today) || undefined} onClick={() => setDate(localDate())}>Hoje</Button>
          <div className={s.barEnd}>
            <button type="button" className={s.googlePill} onClick={() => setGoogleOpen(true)}><span aria-hidden className={s.googleDot} />Google Agenda</button>
            <Button className={`${s.primary} ${s.walkInBtn}`} onClick={() => setWalkIn({ date, time: "08:00" })}>+ Encaixe Manual</Button>
          </div>
        </div>
        <div className={s.barRow}>
          <Segmented label="Modo de exibição da agenda" value={view} options={[["list", "Lista"], ["calendar", "Calendário"]]} onChange={v => remember(v, calMode)} />
          {view === "calendar" && <Segmented label="Intervalo do calendário" value={calMode} options={[["day", "Dia"], ["week", "Semana"]]} onChange={m => remember(view, m)} />}
          {view === "calendar" && <Segmented quiet label="Escala do calendário" value={density} options={[["compact", "Compacto"], ["detailed", "Detalhado"]]} onChange={d => remember(view, calMode, d)} />}
          {admin && unified && <label className={s.barberFilter}><span className={s.srOnly}>Filtrar barbeiro</span><select value={barberId} onChange={e => setBarberId(e.target.value)}><option value="">Todos os barbeiros</option>{barbers.map(b => <option key={b.id} value={b.id}>{b.displayName}</option>)}</select></label>}
          <p className={s.barCaption}>{loading ? "Carregando agenda…" : <>{plural(count, "atendimento", "atendimentos")}<span className={s.tz}> · horários de São Paulo</span></>}</p>
        </div>
      </div>
      {view === "calendar"
        ? <AgendaCalendarView visits={visits} loadedRange={loadedRange} date={date} mode={calMode} density={density} unified={unified} barbers={barbers} ownId={ownId} loading={loading} onOpen={v => setSelectedId(v.id)} onSlot={(d, t) => setWalkIn({ date: d, time: t })} onPickDay={d => { setDate(d); remember("calendar", "day"); }} />
        : loading ? <p role="status" className={s.notice}>Carregando agenda…</p>
        : <div className={s.list}>{next && visitRow(next, true)}{ordered.filter(v => v.id !== next?.id).map(v => visitRow(v))}{!visits.length && <div className={s.emptyList}><p>Nenhum atendimento nesta data.</p><p className={s.muted}>Cliente chegou no balcão? Registre o encaixe e a cadeira já aparece reservada.</p></div>}</div>}
      <VisitSheet visit={selected} busy={busy} onStatus={status} onClose={() => setSelectedId("")} />
      <Sheet open={!!walkIn} title="+ Encaixe Manual" eyebrow={walkIn ? `${walkIn.date.split("-").reverse().join("/")} · ${walkIn.time}` : undefined} onClose={() => setWalkIn(null)}>
        {walkIn && <WalkIn key={`${walkIn.date}-${walkIn.time}`} fields={bookingFields} services={services} date={walkIn.date} time={walkIn.time} barberId={(unified && barberId) || ownId || barbers.find(b => b.isActive)?.id || ""} onSave={async values => { await request("/api/appointments", "POST", values); setWalkIn(null); setNotice("Encaixe registrado na agenda."); await load(); }} />}
      </Sheet>
    </section> : tab === "Meus Horários" || tab === "Horários & Escalas" ? <><Schedule ownId={ownId} barbers={barbers} admin={admin} /><div className={s.section}><GoogleCalendarCard barbers={barbers} ownId={ownId} admin={admin} /></div></> : admin ? <Admin key={tab} tab={tab} /> : null}
    <Sheet open={googleOpen} title="Google Agenda" eyebrow="Integração" onClose={() => setGoogleOpen(false)}><GoogleCalendarCard barbers={barbers} ownId={ownId} admin={admin} compact /></Sheet>
  </>;
}
function WalkIn({ fields, services, date, time, barberId, onSave }: { fields: Field[]; services: Service[]; date: string; time: string; barberId: string; onSave: (body: unknown) => Promise<void> }) {
  const [ids, setIds] = useState<string[]>([]);
  return <><fieldset className={s.section}><legend>Serviços do encaixe</legend>{services.map(service => <label className={s.check} key={service.serviceId}><input type="checkbox" checked={ids.includes(service.serviceId)} onChange={e => setIds(e.target.checked ? [...ids, service.serviceId] : ids.filter(id => id !== service.serviceId))} />{service.name} · {money(service.priceCents)}</label>)}</fieldset><Editor title="Registrar encaixe" fields={fields} initial={{ date, time, barberId }} submit="Registrar encaixe" onSave={async v => { if (!ids.length) throw new Error("Escolha pelo menos um serviço."); await onSave({ barberId: v.barberId, serviceIds: ids, guestName: v.guestName, guestPhone: v.guestPhone, startAt: zonedToUtc(String(v.date), String(v.time)).toISOString() }); }} /></>;
}
