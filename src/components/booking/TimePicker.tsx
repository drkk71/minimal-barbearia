"use client";

import { useEffect, useState } from "react";
import { api, errorMessage, type Availability, type Slot } from "./client-api";
import { addDays, dateLabel, dayOfMonth, dow, today, WEEKDAYS } from "./booking-utils";
import s from "./booking.module.css";

/** Real free slots (GET /api/availability) with the v2 seven-day strip — used to reschedule from /minha-conta. */
export function TimePicker({ date, barber, serviceIds, selected, onDate, onSelect, refresh = 0, onQuote }: {
  date: string; barber: string; serviceIds: string[]; selected: string; onDate: (date: string) => void;
  onSelect: (slot: Slot) => void; refresh?: number; onQuote?: (quote: Availability["quote"]) => void;
}) {
  const [state, setState] = useState<{ loading: boolean; slots: Slot[]; error: string }>({ loading: true, slots: [], error: "" });
  const [retry, setRetry] = useState(0);
  const [strip, setStrip] = useState(() => (date < today() ? today() : date));
  const services = serviceIds.join(",");
  const t = today();
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, slots: [], error: "" });
    api<Availability>(`/api/availability?${new URLSearchParams({ date, barber, services })}`, undefined, controller.signal)
      .then((result) => { setState({ loading: false, slots: result.slots, error: "" }); onQuote?.(result.quote); })
      .catch((error) => { if (!controller.signal.aborted) setState({ loading: false, slots: [], error: errorMessage(error) }); });
    return () => controller.abort();
    // onQuote is an output callback, not part of the availability query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, barber, services, refresh, retry]);
  return <div>
    <div className={s.sectionLabel}><h3>Nova data</h3><span className={s.muted}>
      <button type="button" className={s.calendarTrigger} disabled={strip <= t} onClick={() => setStrip((d) => { const prev = addDays(d, -7); return prev < t ? t : prev; })} aria-label="Semana anterior">‹</button>{" "}
      <button type="button" className={s.calendarTrigger} onClick={() => setStrip((d) => addDays(d, 7))} aria-label="Próxima semana">›</button>
    </span></div>
    <div className={s.week} aria-label="Sete dias">
      {Array.from({ length: 7 }, (_, i) => addDays(strip, i)).map((d) => <button type="button" key={d} className={s.day} disabled={d < t} aria-pressed={d === date} aria-label={dateLabel(d)} onClick={() => onDate(d)}>
        <span>{WEEKDAYS[dow(d)]}</span><strong>{dayOfMonth(d)}</strong><small />
      </button>)}
    </div>
    <p className={s.dateNote}>{dateLabel(date)} · horário de Perdões/MG</p>
    <div aria-live="polite" aria-busy={state.loading}>
      {state.loading ? <div className={s.slots} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} className={s.skeleton} style={{ height: 48, marginBottom: 0 }} />)}</div>
        : state.error ? <div className={`${s.notice} ${s.noticeRow}`} role="alert"><span>{state.error}</span><button type="button" className={s.ghost} onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button></div>
        : !state.slots.length ? <p className={s.empty}>Sem horários livres nesta data. Escolha outro dia.</p>
        : <div className={s.slots} aria-label="Horários disponíveis">{state.slots.map((slot) => <button type="button" key={slot.startAt} className={s.slot} aria-pressed={selected === slot.startAt} onClick={() => onSelect(slot)}>{slot.time}</button>)}</div>}
    </div>
  </div>;
}
