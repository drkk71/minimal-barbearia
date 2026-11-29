"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { addDays, dayOfWeek, timeToMinutes, utcToZoned } from "@/lib/booking/time";
import { localDate, money } from "@/components/booking/client-api";
import { Button, Sheet } from "./controls";
import type { Barber } from "./Panel";
import s from "./panel.module.css";

export type Visit = { id: string; startAt: string; endAt: string; status: string; guestName: string | null; guestPhone: string | null; client: { name: string | null; phone: string | null } | null; barber: Barber; services: { serviceNameSnapshot: string }[]; totalPriceCents: number; clientPackageId: string | null };
export const statuses: Record<string, string> = { CONFIRMED: "Confirmado", IN_PROGRESS: "Em Atendimento", COMPLETED: "Concluído", NO_SHOW: "Não Compareceu", CANCELLED: "Cancelado" };
export const transitions: Record<string, string[]> = { CONFIRMED: ["IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"], IN_PROGRESS: ["COMPLETED", "CANCELLED"] };
export const actionLabel = (t: string) => t === "IN_PROGRESS" ? "Iniciar atendimento" : t === "COMPLETED" ? "Concluir" : t === "CANCELLED" ? "Cancelar" : statuses[t];
export const clientName = (v: Visit) => v.client?.name ?? v.guestName ?? "Cliente";
/** Monday of the local week that contains `date` (the shop opens Mon–Sat; Sunday closes the row). */
export const weekStartOf = (date: string) => addDays(date, -((dayOfWeek(date) + 6) % 7));

export type CalDensity = "compact" | "detailed";
/** Detalhado: 2px/min (120px/h, 15-min visits ≥44px). Compacto: 0.8px/min (48px/h) → 08:00–20:00 = 576px, the whole day on one screen. */
const SCALE: Record<CalDensity, { ppm: number; minBlock: number }> = { detailed: { ppm: 2, minBlock: 24 }, compact: { ppm: 0.8, minBlock: 30 } };
const SLOT_MIN = 30;
const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const dayLabel = (date: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opts }).format(new Date(`${date}T12:00:00Z`)).replace(".", "");
const nowMinutes = () => timeToMinutes(utcToZoned(Date.now()).time);

type Placed = { visit: Visit; date: string; start: number; end: number; lane: number; lanes: number };
/** Side-by-side lanes for overlapping blocks (Google-Agenda style), measured on the visible height. */
function layout(items: Omit<Placed, "lane" | "lanes">[], minBlock: number): Placed[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const out: Placed[] = []; let cluster: Placed[] = [], laneEnds: number[] = [], clusterEnd = -1;
  const flush = () => { for (const p of cluster) p.lanes = laneEnds.length; out.push(...cluster); cluster = []; laneEnds = []; };
  for (const item of sorted) {
    const visualEnd = Math.max(item.end, item.start + minBlock);
    if (item.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex(end => end <= item.start);
    if (lane < 0) { lane = laneEnds.length; laneEnds.push(visualEnd); } else laneEnds[lane] = visualEnd;
    cluster.push({ ...item, lane, lanes: 1 }); clusterEnd = Math.max(clusterEnd, visualEnd);
  }
  flush(); return out;
}

/** Barber identity on the white sheet (Agenda Unificada): the signed-in barber reads obsidian, the others blue / teal. */
export function barberTones(barbers: Barber[], ownId: string) {
  const others = barbers.filter(b => b.id !== ownId);
  return (id: string) => id === ownId ? "self" : String(Math.max(0, others.findIndex(b => b.id === id)) % 2);
}

export function AgendaCalendarView({ visits, loadedRange, date, mode, density = "compact", unified, barbers, ownId, loading, onOpen, onSlot, onPickDay }: {
  visits: Visit[]; loadedRange: string; date: string; mode: "day" | "week"; density?: CalDensity; unified: boolean; barbers: Barber[]; ownId: string; loading: boolean;
  onOpen: (visit: Visit) => void; onSlot: (date: string, time: string) => void; onPickDay: (date: string) => void;
}) {
  const [now, setNow] = useState<number | null>(null), [today, setToday] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { const tick = () => { setNow(nowMinutes()); setToday(localDate()); }; tick(); const id = setInterval(tick, 60_000); return () => clearInterval(id); }, []);
  const { ppm: PPM, minBlock } = SCALE[density], compact = density === "compact";
  const zoned = useMemo(() => visits.map(visit => { const z = utcToZoned(new Date(visit.startAt)); const start = timeToMinutes(z.time); return { visit, date: z.date, start, end: start + Math.max(5, Math.round((Date.parse(visit.endAt) - Date.parse(visit.startAt)) / 60_000)) }; }), [visits]);
  // Week = Seg–Sáb (shop is closed on Sunday); Dom joins as a 7th column only when it holds a visit.
  const days = useMemo(() => {
    if (mode === "day") return [date];
    const monday = weekStartOf(date), sunday = addDays(monday, 6);
    return Array.from({ length: zoned.some(p => p.date === sunday) ? 7 : 6 }, (_, i) => addDays(monday, i));
  }, [mode, date, zoned]);
  const placed = useMemo(() => new Map(days.map(d => [d, layout(zoned.filter(p => p.date === d), minBlock)])), [zoned, days, minBlock]);
  const all = [...placed.values()].flat();
  // 08:00–20:00 grid, widened to the hour when a visit falls outside opening hours.
  const startMin = Math.min(8 * 60, ...all.map(p => Math.floor(p.start / 60) * 60));
  const endMin = Math.max(20 * 60, ...all.map(p => Math.ceil(p.end / 60) * 60));
  const total = endMin - startMin;
  const hours = Array.from({ length: total / 60 + 1 }, (_, i) => startMin + i * 60);
  const barberTone = barberTones(barbers, ownId);
  const legend = unified ? barbers.filter(b => b.isActive || visits.some(v => v.barber.id === b.id)) : [];
  // Day view opens on "now" (today) or the first visit; week view on the first visit of the week.
  const live = mode === "day" && days.includes(today) && now !== null && now >= startMin && now <= endMin;
  const focus = live ? now - 60 : all.length ? Math.min(...all.map(p => p.start)) - 30 : startMin;
  const scrolledFor = useRef("");
  useEffect(() => { // once per loaded range/date/mode — status reloads keep the same range and never yank the scroll.
    const el = scroller.current, [from, to] = loadedRange.split("|");
    if (!el || !from || date < from || date > to) return; // stale data from the previous range
    const key = `${loadedRange}|${date}|${mode}|${density}`; if (scrolledFor.current === key) return;
    scrolledFor.current = key; el.scrollTo({ top: Math.max(0, (focus - startMin) * PPM), behavior: "auto" }); // no-op in Compacto: the whole day fits.
  }, [loadedRange, date, mode, density, focus, startMin, PPM]);
  return <div className={s.cal} data-mode={mode} data-density={density} data-unified={unified || undefined} aria-busy={loading || undefined} style={{ "--days": days.length, "--hour": `${60 * PPM}px` } as CSSProperties}>
    {unified && legend.length > 0 && <ul className={s.calLegend} aria-label="Cores por barbeiro">{legend.map(b => <li key={b.id} data-tone={barberTone(b.id)}><i aria-hidden />{b.displayName}</li>)}<li className={s.calLegendHint}>Toque num horário livre para encaixar</li></ul>}
    <div className={s.calScroll} ref={scroller}>
      <div className={s.calGrid}>
        <div className={s.calCorner} aria-hidden>{loading ? <span className={s.spinner} /> : "BRT"}</div>
        {days.map(d => { const count = placed.get(d)?.filter(p => p.visit.status !== "CANCELLED").length ?? 0;
          return mode === "week"
            ? <button key={d} type="button" className={s.calDay} data-today={d === today || undefined} data-active={d === date || undefined} aria-label={`Abrir ${dayLabel(d, { weekday: "long", day: "numeric", month: "long" })} na visão Dia · ${count} atendimento(s)`} onClick={() => onPickDay(d)}><span>{dayLabel(d, { weekday: "short" })}</span><strong>{dayLabel(d, { day: "2-digit" })}</strong><small>{count ? `${count} cliente${count > 1 ? "s" : ""}` : "livre"}</small></button>
            : <div key={d} className={s.calDay} data-today={d === today || undefined}><span>{dayLabel(d, { weekday: "long" })}</span><strong>{dayLabel(d, { day: "2-digit" })}</strong><small>{count ? `${count} atendimento${count > 1 ? "s" : ""}` : "Dia livre"}</small></div>; })}
        <div className={s.calHours} style={{ height: total * PPM }} aria-hidden>{hours.map(h => <span key={h} style={{ top: (h - startMin) * PPM }}>{hhmm(h)}</span>)}</div>
        {days.map(d => {
          const taken = (placed.get(d) ?? []).filter(p => p.visit.status !== "CANCELLED" && p.visit.status !== "NO_SHOW");
          const slots = Array.from({ length: total / SLOT_MIN }, (_, i) => startMin + i * SLOT_MIN).filter(m => !taken.some(p => p.start < m + SLOT_MIN && p.end > m));
          return <div key={d} className={s.calCol} style={{ height: total * PPM }} data-today={d === today || undefined}>
            {slots.map(m => <button key={m} type="button" className={s.calSlot} style={{ top: (m - startMin) * PPM, height: SLOT_MIN * PPM }} aria-label={`Encaixe livre ${dayLabel(d, { weekday: "short", day: "2-digit" })} às ${hhmm(m)}`} onClick={() => onSlot(d, hhmm(m))}><span>+ {hhmm(m)}</span></button>)}
            {(placed.get(d) ?? []).map(p => { const minutes = p.end - p.start, service = p.visit.services.map(i => i.serviceNameSnapshot).join(" + ");
              // Compacto: < 45 min → one line "09:30 Rafael Costa"; ≥ 45 min → "09:00 · Felipe Santos" + service.
              const size = compact ? (minutes < 45 ? "xs" : "two") : minutes <= 20 ? "xs" : minutes <= 40 ? "sm" : "lg";
              const label = `${hhmm(p.start)} a ${hhmm(p.end)} · ${clientName(p.visit)} · ${service} · ${statuses[p.visit.status]}${unified ? ` · ${p.visit.barber.displayName}` : ""}`;
              return <button key={p.visit.id} type="button" className={s.event} data-status={p.visit.status} data-size={size} data-tone={unified ? barberTone(p.visit.barber.id) : undefined}
                style={{ top: (p.start - startMin) * PPM + 1, height: Math.max(minutes, minBlock) * PPM - (compact ? 2 : 3), left: `calc(${(p.lane / p.lanes) * 100}% + ${compact ? 2 : 3}px)`, width: `calc(${100 / p.lanes}% - ${compact ? 4 : 6}px)` }}
                aria-label={label} title={compact ? label : undefined} onClick={() => onOpen(p.visit)}>
                {compact ? <>
                  <span className={s.evLine}>{mark(p.visit.status)}<span className={s.evTime}>{hhmm(p.start)}</span>{size === "two" && <i aria-hidden>·</i>}<strong className={s.evName}>{clientName(p.visit)}</strong><strong className={s.evFirst} aria-hidden>{clientName(p.visit).split(" ")[0]}</strong></span>
                  {size === "two" && <span className={s.evService}>{service}</span>}
                </> : <>
                  <span className={s.evTime}>{mark(p.visit.status)}{hhmm(p.start)}<i>–{hhmm(p.end)}</i></span>
                  <strong className={s.evName}>{clientName(p.visit)}</strong>
                  <span className={s.evService}>{service}</span>
                  <span className={s.evMeta}><span>{money(p.visit.totalPriceCents)}</span><span className={s.evStatus}>{statuses[p.visit.status]}</span>{unified && <span className={s.evBarber}>{p.visit.barber.displayName.split(" ")[0]}</span>}</span>
                </>}
              </button>; })}
            {d === today && now !== null && now >= startMin && now <= endMin && <div className={s.nowLine} style={{ top: (now - startMin) * PPM }} aria-hidden><span /></div>}
          </div>; })}
      </div>
    </div>
    {!loading && !all.length && <p className={s.calEmpty}>{mode === "day" ? "Nenhum atendimento neste dia." : "Semana livre."} Toque em um horário para registrar um encaixe.</p>}
  </div>;
}

/** Status glyph before the time: pulsing emerald dot while in the chair, a quiet check once done. */
function mark(status: string) {
  return status === "IN_PROGRESS" ? <i className={s.evPulse} aria-hidden /> : status === "COMPLETED" ? <b className={s.evCheck} aria-hidden>✓</b> : null;
}
/** The visit's first pending step is the primary (white) action; cancelling stays a quiet danger. */
export const actionTone = (status: string, t: string) => t === (transitions[status] ?? [])[0] ? s.primary : t === "CANCELLED" ? s.danger : undefined;
export const phoneOf = (v: Visit) => v.client?.phone ?? v.guestPhone ?? null;
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Full visit sheet (bottom-sheet on phones) shared by the calendar, the list and the "Próximo cliente" chip. */
export function VisitSheet({ visit, busy, onStatus, onClose }: { visit: Visit | undefined; busy: string; onStatus: (visit: Visit, next: string) => Promise<boolean>; onClose: () => void }) {
  const z = visit && utcToZoned(new Date(visit.startAt)), zEnd = visit && utcToZoned(new Date(visit.endAt)), phone = visit && phoneOf(visit);
  return <Sheet open={!!visit} title={visit ? clientName(visit) : "Atendimento"} eyebrow={visit && z && zEnd ? `${dayLabel(z.date, { weekday: "long", day: "numeric", month: "long" })} · ${z.time}–${zEnd.time}` : undefined} onClose={onClose}>
    {visit && <div className={s.detail}>
      <p className={s.status} data-status={visit.status}>{statuses[visit.status]}</p>
      <dl className={s.detailList}>
        <div><dt>Serviço</dt><dd>{visit.services.map(i => i.serviceNameSnapshot).join(" + ")}</dd></div>
        <div><dt>Valor</dt><dd className={s.number}>{money(visit.totalPriceCents)}{visit.clientPackageId && " + crédito de pacote"}</dd></div>
        <div><dt>Barbeiro</dt><dd>{visit.barber.displayName}</dd></div>
        <div><dt>Telefone</dt><dd>{phone ? <a href={telHref(phone)}>{phone}</a> : "Não informado"}</dd></div>
      </dl>
      {(transitions[visit.status] ?? []).length ? <div className={s.sheetActions}>{transitions[visit.status].map(t => <Button key={t} busy={busy === visit.id} className={actionTone(visit.status, t)} onClick={async () => { if (await onStatus(visit, t)) onClose(); }}>{actionLabel(t)}</Button>)}</div>
        : <p className={s.muted}>Atendimento encerrado — nenhuma ação pendente.</p>}
    </div>}
  </Sheet>;
}
