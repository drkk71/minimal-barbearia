"use client";

import { useEffect, useState } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { createAppointmentIcs } from "@/lib/ics";
import { api, ApiError, dateTime, DRAFT_KEY, errorMessage, localDate, money, shortDate, type Appointment, type Availability, type Barber, type ClientPackage, type Service } from "./client-api";
import { ConversionShell } from "./ConversionShell";
import { TimePicker } from "./TimePicker";
import s from "./conversion.module.css";

type Draft = { serviceIds: string[]; barber: string; date: string; startAt: string; step: number };
const titles = ["Escolha seus serviços", "Quem vai cuidar do seu visual?", "Encontre seu horário", "Confira e confirme"];
const emptyDraft = (): Draft => ({ serviceIds: [], barber: "any", date: localDate(), startAt: "", step: 1 });

export function BookingFlow({ googleConfigured, initialUserId }: { googleConfigured: boolean; initialUserId?: string }) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [ready, setReady] = useState(false);
  const [catalog, setCatalog] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [userId, setUserId] = useState(initialUserId);
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [packageId, setPackageId] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [quote, setQuote] = useState<Availability["quote"]>();
  const [success, setSuccess] = useState<Appointment>();
  const [retry, setRetry] = useState(0);
  const [packageError, setPackageError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api<{ services: Service[] }>("/api/services"), api<{ barbers: Barber[] }>("/api/barbers")]).then(([services, team]) => {
      if (!active) return;
      setCatalog(services.services); setBarbers(team.barbers); setError("");
      const params = new URLSearchParams(window.location.search);
      let next = emptyDraft();
      try {
        const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
        if (saved && Array.isArray(saved.serviceIds) && typeof saved.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) {
          const ids = saved.serviceIds.filter((id) => services.services.some((s) => s.serviceId === id)).slice(0, 10);
          const validBarber = saved.barber === "any" || team.barbers.some((b) => b.id === saved.barber);
          const validTime = typeof saved.startAt === "string" && Number.isFinite(Date.parse(saved.startAt)) && new Date(saved.startAt) > new Date() && localDate(new Date(saved.startAt)) === saved.date;
          next = { serviceIds: ids, barber: validBarber ? saved.barber : "any", date: saved.date >= localDate() ? saved.date : localDate(), startAt: validTime && validBarber && ids.length === saved.serviceIds.length ? saved.startAt : "", step: 1 };
          if (ids.length) next.step = next.startAt ? 4 : Math.min(3, Math.max(1, Number(saved.step) || 1));
        }
      } catch { /* A blocked or stale browser store must never prevent booking. */ }
      const preselected = team.barbers.find((b) => b.slug === params.get("barber"));
      if (preselected && preselected.id !== next.barber) next = { ...next, barber: preselected.id, startAt: "", step: 1 };
      if (!next.serviceIds.length && params.get("service") && services.services.some((s) => s.serviceId === params.get("service"))) next.serviceIds = [params.get("service")!];
      setDraft(next); setReady(true);
    }).catch((error) => { if (active) setError(errorMessage(error)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* In-memory choice still works if storage is unavailable. */ }
  }, [draft, ready]);
  useEffect(() => {
    if (!userId || draft.step !== 4) return;
    let active = true;
    api<{ packages: ClientPackage[] }>("/api/me/packages").then((r) => { if (active) { setPackages(r.packages); setPackageError(""); } }).catch(() => { if (active) setPackageError("Não foi possível consultar seus pacotes. Você pode tentar novamente ou pagar presencialmente."); });
    return () => { active = false; };
  }, [userId, draft.step, refresh]);
  useEffect(() => {
    if (!ready || draft.step !== 4) return;
    const controller = new AbortController();
    api<Availability>(`/api/availability?${new URLSearchParams({ date: draft.date, barber: draft.barber, services: draft.serviceIds.join(",") })}`, undefined, controller.signal)
      .then(result => { if (!controller.signal.aborted) setQuote(result.quote); })
      .catch(error => { if (!controller.signal.aborted) { setQuote(undefined); setError(errorMessage(error)); } });
    return () => controller.abort();
  }, [ready, draft.step, draft.date, draft.barber, draft.serviceIds, refresh]);
  const selectedServices = catalog.filter((s) => draft.serviceIds.includes(s.serviceId));
  const lines = draft.step >= 3 && quote ? quote.lines : selectedServices.map(service => ({ ...service, priceCents: recurringOffer(service) ? service.basePriceCents : service.priceCents }));
  const totalDuration = lines.reduce((n, s) => n + s.durationMinutes, 0);
  const totalPrice = lines.reduce((n, s) => n + s.priceCents, 0);
  const eligible = packages.filter((p) => p.status === "ACTIVE" && p.remainingCredits > 0 && Date.parse(p.expiresAt) > Math.max(Date.now(), Date.parse(draft.startAt)) && draft.serviceIds.includes(p.package.serviceId));
  const chosenPackage = eligible.find((p) => p.id === packageId);
  const amount = totalPrice - (chosenPackage ? lines.find((l) => l.serviceId === chosenPackage.package.serviceId)?.priceCents ?? 0 : 0);
  const update = (change: Partial<Draft>, invalidate = false) => { setDraft((old) => ({ ...old, ...change, ...(invalidate ? { startAt: "" } : {}) })); if (invalidate) { setQuote(undefined); setPackageId(""); } };
  async function confirm() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const { appointment } = await api<{ appointment: Appointment }>("/api/appointments", { barberId: draft.barber, serviceIds: draft.serviceIds, startAt: draft.startAt, clientId: userId, ...(chosenPackage ? { clientPackageId: chosenPackage.id } : {}) });
      setSuccess(appointment);
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* optional storage */ }
    } catch (error) {
      if (error instanceof ApiError && error.code === "SLOT_UNAVAILABLE") { update({ step: 3, startAt: "" }); setRefresh((n) => n + 1); setError("Este horário acabou de ser reservado. Atualizamos a grade: escolha outro horário."); }
      else if (error instanceof ApiError && error.code === "UNAUTHENTICATED") { setUserId(undefined); setError("Sua sessão terminou. Entre novamente para confirmar sua escolha."); }
      else { setError(errorMessage(error)); setRefresh((n) => n + 1); }
    } finally { setBusy(false); }
  }
  if (success) return <ConversionShell><p className={s.eyebrow}>Tudo certo · sua cadeira está reservada</p><h1 className={s.title}>Agendamento confirmado</h1><p className={s.subtitle}>Te esperamos na Minimal Barbearia.</p>
    <section className={s.panel}><Summary appointment={success} /><p className={s.meta}>Rua Fernão Dias, 308A — Centro, Perdões/MG. Pagamento presencial.</p></section>
    <div className={s.stack}><button className={s.primary} onClick={() => {
      const url = URL.createObjectURL(new Blob([createAppointmentIcs(success)], { type: "text/calendar;charset=utf-8" }));
      const link = document.createElement("a"); link.href = url; link.download = `minimal-${success.id}.ics`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }}>Adicionar à Agenda (.ics)</button><a className={s.button} href="/minha-conta">Ver minha conta</a><button className={s.button} onClick={() => { setSuccess(undefined); setDraft(emptyDraft()); setQuote(undefined); setPackageId(""); setError(""); }}>Fazer novo agendamento</button></div>
  </ConversionShell>;
  return <ConversionShell>
    <ol className={s.stepper} aria-label="Etapas do agendamento">{["Serviços", "Barbeiro", "Horário", "Confirmar"].map((label, i) => <li key={label} aria-current={draft.step === i + 1 ? "step" : undefined}>{i + 1}. {label}</li>)}</ol>
    <p className={s.eyebrow}>Seu próximo cuidado · {draft.step} de 4</p>
    <h1 className={s.title}>{titles[draft.step - 1]}</h1>
    <p className={s.subtitle}>{draft.step === 1 ? "Do corte ao acabamento. Escolha o que combina com sua visita." : draft.step === 2 ? "Escolha seu profissional ou o primeiro horário disponível." : draft.step === 3 ? "Disponibilidade real, sem precisar entrar na conta." : "Falta só confirmar. O pagamento é na barbearia."}</p>
    {error && <p className={`${s.notice} ${s.error}`} role="alert">{error}</p>}
    {loading ? <p className={s.notice} role="status">Carregando serviços e profissionais…</p> : !ready ? <button className={s.button} onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button> : <>
      {draft.step === 1 && <>
        <label className={s.field}>Buscar serviço<input className={s.input} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Corte, barba, acabamento…" /></label>
        <div className={s.filters} aria-label="Categorias">{["Todos", "Cabelo", "Acabamento", "Barba", "Combos", "Estética"].map((c) => <button className={s.chip} key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className={s.list}>{catalog.filter((s) => (category === "Todos" || category === s.category) && s.name.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR"))).map((service) => <button className={s.service} key={service.serviceId} aria-label={`Selecionar ${service.name}`} aria-pressed={draft.serviceIds.includes(service.serviceId)} disabled={!draft.serviceIds.includes(service.serviceId) && draft.serviceIds.length >= 10} onClick={() => update({ serviceIds: draft.serviceIds.includes(service.serviceId) ? draft.serviceIds.filter((id) => id !== service.serviceId) : [...draft.serviceIds, service.serviceId] }, true)}>
          <span><strong>{service.name}</strong><span className={s.meta}>{service.category} · {service.durationMinutes} min</span>{recurringOffer(service) ? <span className={s.badge}>Seg a Qua · -R$ 5</span> : service.promotionTitle && <span className={s.badge}>Promoção · {service.promotionTitle}</span>}</span><span className={s.price}>{!recurringOffer(service) && service.priceCents < service.basePriceCents && <del>{money(service.basePriceCents)}</del>}{money(recurringOffer(service) ? service.basePriceCents : service.priceCents)}{recurringOffer(service) && <span className={s.promoPrice}>{money(recurringOffer(service)!.promoPriceCents)}<small>Seg–Qua</small></span>}</span><span className={s.check} aria-hidden="true">{draft.serviceIds.includes(service.serviceId) ? "✓" : "+"}</span>
        </button>)}</div>
        {!catalog.some((s) => (category === "Todos" || category === s.category) && s.name.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR"))) && <p className={s.notice}>Nenhum serviço encontrado. Tente outra busca ou categoria.</p>}
      </>}
      {draft.step === 2 && <div className={s.barbers}>{barbers.map((b) => <button className={s.barber} key={b.id} aria-pressed={draft.barber === b.id} onClick={() => update({ barber: b.id }, true)}>
        {/* Fixed dimensions reserve the portrait space before loading. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {b.avatarUrl || b.slug === "thiago" || b.slug === "gustavo" ? <img src={b.avatarUrl || `/images/${b.slug}-editorial.png`} alt={`Retrato de ${b.displayName}`} width={300} height={400} /> : <span className={s.portraitPlaceholder} role="img" aria-label={`Monograma de ${b.displayName}`}>
          {b.displayName.trim().split(/[\s-]+/u).slice(0, 2).map(part => Array.from(part)[0]).join("").toLocaleUpperCase("pt-BR")}
        </span>}
        <span><strong>{b.displayName}</strong><br /><small className={s.meta}>{b.slug === "thiago" ? "Dono · Barbeiro" : "Barbeiro"}{draft.barber === b.id ? " · Selecionado" : ""}</small></span>
      </button>)}<button className={`${s.barber} ${s.any}`} aria-pressed={draft.barber === "any"} onClick={() => update({ barber: "any" }, true)}><strong>Qualquer disponível</strong><br /><small className={s.meta}>Veja os horários livres de toda a equipe{draft.barber === "any" ? " · Selecionado" : ""}</small></button></div>}
      {draft.step === 3 && <><TimePicker date={draft.date} barber={draft.barber} serviceIds={draft.serviceIds} selected={draft.startAt} onDate={(date) => update({ date }, true)} onSelect={(slot) => update({ startAt: slot.startAt })} refresh={refresh} onQuote={setQuote} /><VisitPrices lines={quote?.lines} /></>}
      {draft.step === 4 && <><section className={s.panel}><dl className={s.summary}><div><dt>Serviços</dt><dd>{lines.map((s) => s.name).join(" + ")}</dd></div><div><dt>Profissional</dt><dd>{barbers.find((b) => b.id === draft.barber)?.displayName ?? "Qualquer disponível"}</dd></div><div><dt>Quando</dt><dd>{dateTime(draft.startAt)}</dd></div><div><dt>Duração</dt><dd>{totalDuration} min</dd></div><div><dt>Valor presencial</dt><dd>{quote ? money(amount) : "Consultando valor…"}{chosenPackage ? " + 1 crédito" : ""}</dd></div></dl></section>
        <VisitPrices lines={quote?.lines} />
        {userId ? <><section className={s.panel}><h2>Como você prefere pagar?</h2><label className={s.field}>Pagamento<select aria-label="Pagamento" className={s.input} value={chosenPackage?.id ?? ""} onChange={(e) => setPackageId(e.target.value)}><option value="">Pagar presencialmente · {money(totalPrice)}</option>{eligible.map((p) => <option value={p.id} key={p.id}>Usar crédito: {p.package.name} ({p.remainingCredits}/{p.totalCredits})</option>)}</select></label>{chosenPackage && <p className={s.meta}>1 crédito cobre {lines.find((l) => l.serviceId === chosenPackage.package.serviceId)?.name}. Validade: {shortDate(chosenPackage.expiresAt)}. Outros serviços são pagos presencialmente.</p>}{!eligible.length && <p className={s.meta}>Nenhum crédito de pacote compatível e válido para esta seleção e data.</p>}{packageError && <div role="status" className={s.notice}>{packageError}<button className={s.button} onClick={() => setRefresh((n) => n + 1)}>Consultar pacotes novamente</button></div>}</section><button className={s.primary} disabled={busy || !quote} onClick={confirm}>{busy ? "Confirmando…" : "Confirmar Agendamento"}</button></> : <section className={s.panel}><h2>Entre para reservar sua cadeira</h2><p className={s.meta}>Sua escolha está guardada enquanto você entra ou cria uma conta.</p><AuthForm googleConfigured={googleConfigured} callbackUrl="/agendar?resume=1" onSuccess={async () => { const session = await api<{ user?: { id: string } }>("/api/auth/session"); setUserId(session.user?.id); }} /></section>}
      </>}
      <div className={s.actions}>{draft.step > 1 && <button className={s.button} disabled={busy} onClick={() => { update({ step: draft.step - 1 }); setError(""); }}>Voltar</button>}</div>
      {draft.step < 4 && <footer className={s.footer}><div className={s.footerInner}><div><span className={s.meta}>{draft.serviceIds.length} serviço{draft.serviceIds.length !== 1 ? "s" : ""} · {totalDuration} min</span><div className={s.total}>{draft.step === 3 && !quote ? "Consultando valor…" : money(totalPrice)}</div>{draft.step < 3 && selectedServices.some(service => recurringOffer(service)) && <span className={s.meta}>Desconto conforme a data da visita</span>}</div><button className={s.primary} disabled={!draft.serviceIds.length || (draft.step === 3 && (!draft.startAt || !quote))} onClick={() => { update({ step: draft.step + 1 }); setError(""); window.scrollTo({ top: 0 }); }}>Continuar</button></div></footer>}
    </>}
  </ConversionShell>;
}

function recurringOffer(service: Service) {
  return service.promotions?.filter(p => p.daysOfWeek.length === 3 && [1, 2, 3].every(day => p.daysOfWeek.includes(day)) && service.basePriceCents - p.promoPriceCents === 500)
    .sort((a, b) => a.promoPriceCents - b.promoPriceCents)[0];
}

function VisitPrices({ lines }: { lines?: Service[] }) {
  return <section className={s.visitPrices} aria-label="Valores para a data escolhida" aria-live="polite">
    {!lines ? <p className={s.meta}>Consultando valores para esta data…</p> : lines.map(line => <div className={s.visitLine} key={line.serviceId}>
      <span>{line.name}{line.priceCents < line.basePriceCents && <span className={s.badge}>Economize {money(line.basePriceCents - line.priceCents)}</span>}</span>
      <span className={s.price}>{line.priceCents < line.basePriceCents && <del>{money(line.basePriceCents)}</del>}{money(line.priceCents)}</span>
    </div>)}
  </section>;
}

export function Summary({ appointment: a }: { appointment: Appointment }) {
  return <dl className={s.summary}><div><dt>Serviços</dt><dd>{a.services.map((s) => s.serviceNameSnapshot).join(" + ")}</dd></div><div><dt>Profissional</dt><dd>{a.barber.displayName}</dd></div><div><dt>Quando</dt><dd>{dateTime(a.startAt)}</dd></div><div><dt>Duração</dt><dd>{a.totalDurationMinutes} min</dd></div><div><dt>Pagamento</dt><dd>{money(a.totalPriceCents)} presencial{a.clientPackageId ? " + 1 crédito utilizado" : ""}</dd></div></dl>;
}
