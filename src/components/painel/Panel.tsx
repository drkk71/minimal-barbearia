"use client";
import { useCallback, useEffect, useState } from "react";
import { addDays, localDayRange, zonedToUtc } from "@/lib/booking/time";
import { localDate, money } from "@/components/booking/client-api";
import { Button, Editor, Modal, request, text, type Field } from "./controls";
import { Schedule } from "./Schedule";
import { Admin } from "./Admin";
import s from "./panel.module.css";
export type Barber = { id: string; displayName: string; isActive: boolean };
type Visit = { id: string; startAt: string; endAt: string; status: string; guestName: string | null; guestPhone: string | null; client: { name: string | null; phone: string | null } | null; barber: Barber; services: { serviceNameSnapshot: string }[]; totalPriceCents: number; clientPackageId: string | null };
type Service = { serviceId: string; name: string; priceCents: number };
const statuses: Record<string, string> = { CONFIRMED: "Confirmado", IN_PROGRESS: "Em Atendimento", COMPLETED: "Concluído", NO_SHOW: "Não Compareceu", CANCELLED: "Cancelado" };
const transitions: Record<string, string[]> = { CONFIRMED: ["IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"], IN_PROGRESS: ["COMPLETED", "CANCELLED"] };
export function Panel({ role, name, ownId, barbers }: { role: "ADMIN" | "BARBER"; name: string; ownId: string; barbers: Barber[] }) {
  const admin = role === "ADMIN";
  const [tab, setTab] = useState("Minha Agenda"), [date, setDate] = useState(localDate()), [barberId, setBarberId] = useState(ownId);
  const [visits, setVisits] = useState<Visit[]>([]), [services, setServices] = useState<Service[]>([]), [error, setError] = useState(""), [notice, setNotice] = useState(""), [loading, setLoading] = useState(true), [busy, setBusy] = useState("");
  const agenda = tab === "Minha Agenda" || tab === "Agenda Unificada";
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    try {
      const range = localDayRange(date);
      const params = new URLSearchParams({ from: range.start.toISOString(), to: range.end.toISOString() });
      const id = tab === "Minha Agenda" ? ownId : barberId;
      if (id) params.set("barberId", id);
      const result = await request<{ appointments: Visit[] }>(`/api/appointments?${params}`, "GET", undefined, signal);
      setVisits(result.appointments);
    } catch (e) { if (!signal?.aborted) setError(e instanceof Error ? e.message : "Falha ao carregar agenda."); } finally { if (!signal?.aborted) setLoading(false); }
  }, [date, barberId, tab, ownId]);
  useEffect(() => { if (!agenda) return; const ctrl = new AbortController(); void load(ctrl.signal); return () => ctrl.abort(); }, [load, agenda]);
  useEffect(() => { request<{ services: Service[] }>("/api/services").then(r => setServices(r.services)).catch(e => setError(e.message)); }, []);
  async function status(visit: Visit, next: string) {
    setBusy(visit.id); setError("");
    try { await request(`/api/appointments/${visit.id}/status`, "PATCH", { status: next }); setNotice(`Atendimento: ${statuses[next]}.`); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Falha ao atualizar."); } finally { setBusy(""); }
  }
  const next = visits.find(v => v.status === "IN_PROGRESS") ?? visits.find(v => v.status === "CONFIRMED" && Date.parse(v.endAt) >= Date.now());
  function visitRow(v: Visit, featured = false) {
    return <article key={v.id} className={featured ? s.next : s.row} aria-label={`Atendimento de ${v.client?.name ?? v.guestName}`}>
      <div>{featured && <p className={s.eyebrow}>Próximo cliente / cadeira reservada</p>}<time className={s.time} dateTime={v.startAt}>{new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(v.startAt))}</time><h3>{v.client?.name ?? v.guestName}</h3><p>{v.services.map(i => i.serviceNameSnapshot).join(" + ")}</p><p className={s.muted}>{v.barber.displayName} · {v.client?.phone ?? v.guestPhone ?? "Telefone não informado"} · {money(v.totalPriceCents)}{v.clientPackageId && " + crédito de pacote"}</p><p className={s.status} data-status={v.status}>{statuses[v.status]}</p></div>
      <div className={s.actions}>{(transitions[v.status] ?? []).map(t => <Button key={t} busy={busy === v.id} className={t === "IN_PROGRESS" ? s.primary : t === "CANCELLED" ? s.danger : undefined} onClick={() => status(v, t)}>{t === "IN_PROGRESS" ? "Iniciar atendimento" : t === "COMPLETED" ? "Concluir" : statuses[t]}</Button>)}</div>
    </article>;
  }
  const bookingFields: Field[] = [text("guestName", "Nome do cliente"), { ...text("guestPhone", "Telefone"), type: "tel" }, { key: "date", label: "Data do encaixe", type: "date", required: true }, { key: "time", label: "Hora do encaixe", type: "time", required: true }, ...(admin ? [{ key: "barberId", label: "Barbeiro do encaixe", required: true, options: barbers.filter(b => b.isActive).map(b => ({ value: b.id, label: b.displayName })) }] : [])];
  return <><p className={s.eyebrow}>Seu dia na Minimal</p><h1>Bom trabalho, {name.split(" ")[0]}.</h1><p className={s.muted}>{admin ? "Agenda, equipe e operação em um só lugar." : "Sua cadeira, seus clientes, seu tempo."}</p>
    <nav className={s.tabs} aria-label="Seções do painel">{["Minha Agenda", ...(admin ? ["Agenda Unificada", "Horários & Escalas", "Serviços", "Promoções", "Pacotes & Créditos", "Equipe & Config", "Resumo Operacional"] : ["Meus Horários"])].map(t => <Button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setError(""); setNotice(""); if (t === "Agenda Unificada") setBarberId(""); }}>{t}</Button>)}</nav>
    {notice && <p role="status" className={s.notice}>{notice}</p>}{error && <div role="alert" className={s.error}>{error} <Button onClick={() => load()}>Tentar novamente</Button></div>}
    {agenda ? <section aria-label={tab}><h2>{tab}</h2><div className={s.toolbar}><label>Data da agenda<input type="date" required value={date} onChange={e => { if (e.target.value) setDate(e.target.value); }} /></label><Button onClick={() => setDate(addDays(date,-1))}>Dia anterior</Button><Button onClick={() => setDate(localDate())}>Hoje</Button><Button onClick={() => setDate(addDays(date,1))}>Próximo dia</Button>{admin && tab === "Agenda Unificada" && <label>Filtrar barbeiro<select value={barberId} onChange={e => setBarberId(e.target.value)}><option value="">Todos os barbeiros</option>{barbers.map(b => <option key={b.id} value={b.id}>{b.displayName}</option>)}</select></label>}
      <Modal title="+ Encaixe Manual">{close => <WalkIn key={date} fields={bookingFields} services={services} date={date} ownId={ownId} onSave={async values => { await request("/api/appointments", "POST", values); close(); setNotice("Encaixe registrado na agenda."); await load(); }} />}</Modal>
    </div>{loading ? <p role="status" className={s.notice}>Carregando agenda…</p> : <>{next && visitRow(next,true)}<p className={s.muted}>{visits.length} atendimento(s) · horários de São Paulo</p>{visits.filter(v => v.id !== next?.id).map(v => visitRow(v))}{!visits.length && <p className={s.notice}>Nenhum atendimento nesta data. Você pode registrar um encaixe no balcão.</p>}</>}</section> : tab === "Meus Horários" || tab === "Horários & Escalas" ? <Schedule ownId={ownId} barbers={barbers} admin={admin} /> : admin ? <Admin key={tab} tab={tab} /> : null}
  </>;
}
function WalkIn({ fields, services, date, ownId, onSave }: { fields: Field[]; services: Service[]; date: string; ownId: string; onSave: (body: unknown) => Promise<void> }) {
  const [ids, setIds] = useState<string[]>([]);
  return <><fieldset className={s.section}><legend>Serviços do encaixe</legend>{services.map(service => <label className={s.check} key={service.serviceId}><input type="checkbox" checked={ids.includes(service.serviceId)} onChange={e => setIds(e.target.checked ? [...ids, service.serviceId] : ids.filter(id => id !== service.serviceId))} />{service.name} · {money(service.priceCents)}</label>)}</fieldset><Editor title="Registrar encaixe" fields={fields} initial={{ date, time: "08:00", barberId: ownId }} submit="Registrar encaixe" onSave={async v => { if (!ids.length) throw new Error("Escolha pelo menos um serviço."); await onSave({ barberId: v.barberId, serviceIds: ids, guestName: v.guestName, guestPhone: v.guestPhone, startAt: zonedToUtc(String(v.date),String(v.time)).toISOString() }); }} /></>;
}
