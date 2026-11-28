"use client";

import { useEffect, useState } from "react";
import { api, errorMessage, localDate, type Availability, type Slot } from "./client-api";
import s from "./conversion.module.css";

export function TimePicker({ date, barber, serviceIds, selected, onDate, onSelect, refresh = 0, onQuote }: {
  date: string; barber: string; serviceIds: string[]; selected: string; onDate: (date: string) => void;
  onSelect: (slot: Slot) => void; refresh?: number; onQuote?: (quote: Availability["quote"]) => void;
}) {
  const [state, setState] = useState<{ loading: boolean; slots: Slot[]; error: string }>({ loading: true, slots: [], error: "" });
  const [retry, setRetry] = useState(0);
  const services = serviceIds.join(",");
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
    <label className={s.field}>Data do atendimento<input className={s.input} type="date" min={localDate()} value={date} onChange={(e) => { if (e.target.value) onDate(e.target.value); }} required /></label>
    <p className={s.meta}>Horários de Perdões · America/Sao_Paulo. A reserva é garantida na confirmação.</p>
    <div aria-live="polite" aria-busy={state.loading}>
      {state.loading ? <p className={s.notice}>Consultando horários disponíveis…</p> : state.error ? <div className={s.notice}><p role="alert" className={s.error}>{state.error}</p><button className={s.button} onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button></div> : !state.slots.length ? <p className={s.notice}>Sem horários disponíveis nesta data. A barbearia pode estar fechada ou sem vagas. Escolha outro dia.</p> : <div className={s.slots} aria-label="Horários disponíveis">{state.slots.map((slot) => <button type="button" key={slot.startAt} className={s.slot} aria-pressed={selected === slot.startAt} onClick={() => onSelect(slot)}>{slot.time}</button>)}</div>}
    </div>
  </div>;
}
