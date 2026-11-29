"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createAppointmentIcs } from "@/lib/ics";
import { accountHref, api, ApiError, errorMessage, firstName, money, shortDate, type Appointment, type Availability, type Barber, type ClientPackage, type Service, type SessionUser, type Slot } from "./client-api";
import { addDays, barberPhoto, dateLabel, dayOfMonth, daysLabel, dow, estimatePrice, fold, generalPrice, monthDays, monthLabel, pct, promoOn, recurringPromo, today, WEEKDAYS, zonedDate, zonedTime } from "./booking-utils";
import { iconKeyFor, SPOTLIGHT } from "./service-icons";
import { AuthPanel } from "./AuthPanel";
import { Sheet } from "./Sheet";
import { BarberPortrait, CheckMark, ClockIcon, DuoIcon, GoIcon, ServiceIcon } from "./ServiceIcon";
import { TopBar } from "./TopBar";
import { v2Fonts } from "./fonts";
import s from "./booking.module.css";

type Step = "schedule" | "confirm" | "success";
const ORDER: Record<Step, number> = { schedule: 0, confirm: 1, success: 2 };
const CATEGORY_ORDER = ["Cabelo", "Combos", "Barba", "Acabamento", "Estética"];
const DRAFT_KEY = "minimal.booking.v2";
type Draft = { serviceId: string; barber: string; date: string; slot: Slot };
const ADDRESS = "Rua Fernão Dias, 308A · Centro · Perdões/MG";

/** Price with the real discount: struck base, final price and the % pill (never a "-R$" amount). */
function Price({ base, price, tagClass }: { base: number; price: number; tagClass?: string }) {
  return <>{price < base && <del>{money(base)}</del>}<span className={s.price}>{money(price)}</span>{price < base && <span className={`${s.tag} ${tagClass ?? ""}`}>-{pct(base, price)}%</span>}</>;
}

export function BookingFlow({ googleEnabled, initialUser }: { googleEnabled: boolean; initialUser: SessionUser | null }) {
  // Catalogue (GET /api/services + GET /api/barbers)
  const [catalog, setCatalog] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [anim, setAnim] = useState(0);
  // Booking sheet
  const [service, setService] = useState<Service | null>(null);
  const [open, setOpen] = useState(false);
  const [barber, setBarber] = useState("any");
  const [date, setDate] = useState(() => { const t = today(); return dow(t) === 0 ? addDays(t, 1) : t; });
  const [strip, setStrip] = useState(today);
  const [step, setStep] = useState<Step>("schedule");
  const [dir, setDir] = useState<"fwd" | "back" | null>(null);
  const [avail, setAvail] = useState<{ loading: boolean; slots: Slot[]; error: string; key: string; quote?: Service }>({ loading: false, slots: [], error: "", key: "" });
  const [refresh, setRefresh] = useState(0);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [packages, setPackages] = useState<{ loading: boolean; list: ClientPackage[]; error: boolean }>({ loading: false, list: [], error: false });
  const [credit, setCredit] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [calOpen, setCalOpen] = useState(false);
  const [calMonth, setCalMonth] = useState({ y: 0, m: 0 });
  const returnFocus = useRef<HTMLElement | null>(null);

  // 1) Real catalogue and team; silent support for ?barber= / ?barbeiro= / ?service= and the Google "resume" return.
  useEffect(() => {
    let active = true;
    setLoad("loading");
    Promise.all([api<{ services: Service[] }>("/api/services"), api<{ barbers: Barber[] }>("/api/barbers")]).then(([sv, team]) => {
      if (!active) return;
      setCatalog(sv.services); setBarbers(team.barbers); setLoad("ready");
      const params = new URLSearchParams(window.location.search);
      const pref = (params.get("barber") || params.get("barbeiro") || "").toLowerCase();
      const preBarber = team.barbers.find((b) => b.slug === pref || b.id === pref);
      if (preBarber) setBarber(preBarber.id);
      const wanted = params.get("service");
      const preService = wanted ? sv.services.find((x) => x.serviceId === wanted || iconKeyFor(x.name, x.category) === wanted) : undefined;
      let draft: Draft | null = null;
      if (params.get("resume")) {
        try { draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null; } catch { draft = null; }
        params.delete("resume");
        window.history.replaceState(null, "", `${window.location.pathname}${params.size ? `?${params}` : ""}`);
      }
      const draftService = draft && sv.services.find((x) => x.serviceId === draft.serviceId);
      if (draft && draftService && Date.parse(draft.slot.startAt) > Date.now() && (draft.barber === "any" || team.barbers.some((b) => b.id === draft.barber))) {
        setService(draftService); setBarber(draft.barber); setDate(draft.date); setStrip(draft.date); setSlot(draft.slot);
        setStep("confirm"); setDir(null); setOpen(true);
      } else if (preService) { setService(preService); setStep("schedule"); setOpen(true); }
    }).catch((e) => { if (active) { setLoadError(errorMessage(e)); setLoad("error"); } });
    return () => { active = false; };
  }, [retry]);

  // 2) Real free slots + real quoted price for service × barber × date.
  const live = open && !!service && step !== "success";
  const availKey = service ? `${service.serviceId}|${barber}|${date}` : "";
  useEffect(() => {
    if (!live || !service) return;
    const controller = new AbortController();
    setAvail((a) => ({ ...a, loading: true, error: "" }));
    api<Availability>(`/api/availability?${new URLSearchParams({ date, barber, services: service.serviceId })}`, undefined, controller.signal)
      .then((r) => setAvail({ loading: false, slots: r.slots, error: "", key: `${service.serviceId}|${barber}|${date}`, quote: r.quote.lines[0] }))
      .catch((e) => { if (!controller.signal.aborted) setAvail({ loading: false, slots: [], error: errorMessage(e), key: "" }); });
    return () => controller.abort();
  }, [live, service, barber, date, refresh]);

  // 3) Package credits of the signed-in client, on the confirmation step.
  useEffect(() => {
    if (!user || step !== "confirm" || !open) return;
    let active = true;
    setPackages((p) => ({ ...p, loading: true, error: false }));
    api<{ packages: ClientPackage[] }>("/api/me/packages").then((r) => { if (active) setPackages({ loading: false, list: r.packages, error: false }); })
      .catch(() => { if (active) setPackages({ loading: false, list: [], error: true }); });
    return () => { active = false; };
  }, [user, step, open]);

  // Sliding white indicator under the active category.
  const navRef = useRef<HTMLElement>(null), indRef = useRef<HTMLSpanElement>(null), indPlaced = useRef(false);
  const moveInd = useCallback((instant: boolean) => {
    const nav = navRef.current, ind = indRef.current, active = nav?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!nav || !ind || !active || !active.offsetWidth) return;
    if (instant) ind.classList.remove(s.ready);
    ind.style.width = `${active.offsetWidth}px`; ind.style.height = `${active.offsetHeight}px`;
    ind.style.transform = `translate3d(${active.offsetLeft}px,${active.offsetTop}px,0)`;
    if (instant) { void ind.offsetWidth; ind.classList.add(s.ready); }
  }, []);
  useLayoutEffect(() => { if (load !== "ready") return; moveInd(!indPlaced.current); indPlaced.current = true; }, [category, load, moveInd]);
  useEffect(() => {
    let frame = 0;
    const onResize = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => moveInd(true)); };
    window.addEventListener("resize", onResize, { passive: true });
    void document.fonts?.ready.then(() => moveInd(true));
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", onResize); };
  }, [moveInd]);

  const categories = useMemo(() => {
    const present = [...new Set(catalog.map((x) => x.category))];
    return [...CATEGORY_ORDER.filter((c) => present.includes(c)), ...present.filter((c) => !CATEGORY_ORDER.includes(c))];
  }, [catalog]);
  const spotlight = useMemo(() => SPOTLIGHT.map((key) => catalog.find((x) => iconKeyFor(x.name, x.category) === key)).filter((x): x is Service => !!x), [catalog]);
  const offer = useMemo(() => {
    const promos = catalog.map((x) => ({ x, p: recurringPromo(x) })).filter((v) => v.p);
    if (!promos.length) return null;
    return { days: daysLabel(promos[0].p!.daysOfWeek), max: Math.max(...promos.map(({ x, p }) => pct(x.basePriceCents, p!.promoPriceCents))), count: promos.length };
  }, [catalog]);
  const term = fold(query.trim());
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pickCategory(c: string, button: HTMLButtonElement) {
    if (c === category) return;
    setCategory(c); setAnim((n) => (reduced() ? 0 : n + 1));
    const nav = navRef.current;
    if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: button.offsetLeft - (nav.clientWidth - button.offsetWidth) / 2, behavior: reduced() ? "auto" : "smooth" });
  }
  function go(next: Step) { setDir(ORDER[next] > ORDER[step] ? "fwd" : ORDER[next] < ORDER[step] ? "back" : null); setStep(next); }
  function openFlow(x: Service, from: HTMLElement) {
    returnFocus.current = from;
    setService(x); setSlot(null); setStep("schedule"); setDir(null); setNotice(""); setAppointment(null); setCredit(""); setOpen(true);
  }
  function closed() {
    setOpen(false); setCalOpen(false);
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* optional storage */ }
    if (step === "success") { setStep("schedule"); setSlot(null); setAppointment(null); }
    if (returnFocus.current?.isConnected) returnFocus.current.focus();
  }
  function chooseDate(d: string) { setDate(d); setSlot(null); setNotice(""); }
  function chooseSlot(x: Slot) {
    if (!service) return;
    setSlot(x); setCredit(""); setNotice(""); go("confirm");
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ serviceId: service.serviceId, barber, date, slot: x } satisfies Draft)); } catch { /* optional storage */ }
  }

  async function confirm(who: SessionUser) {
    if (!service || !slot || busy) return;
    setBusy(true); setNotice("");
    try {
      const { appointment: saved } = await api<{ appointment: Appointment }>("/api/appointments", {
        barberId: barber, serviceIds: [service.serviceId], startAt: slot.startAt, clientId: who.id, ...(credit ? { clientPackageId: credit } : {}),
      });
      setAppointment(saved); go("success");
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* optional storage */ }
    } catch (e) {
      if (e instanceof ApiError && e.code === "SLOT_UNAVAILABLE") {
        setSlot(null); go("schedule"); setRefresh((n) => n + 1);
        setNotice("Esse horário acabou de ser ocupado. Atualizamos a agenda — escolha outro horário.");
      } else if (e instanceof ApiError && e.code === "UNAUTHENTICATED") {
        setUser(null); setNotice("Sua sessão expirou. Entre novamente para confirmar.");
      } else if (e instanceof ApiError && e.code.startsWith("PACKAGE")) {
        setCredit(""); setNotice(`${e.message} Você pode confirmar pagando na barbearia.`);
        setPackages((p) => ({ ...p, list: p.list.filter((x) => x.id !== credit) }));
      } else setNotice(errorMessage(e));
    } finally { setBusy(false); }
  }

  function downloadIcs() {
    if (!appointment) return;
    const url = URL.createObjectURL(new Blob([createAppointmentIcs(appointment)], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = `minimal-${zonedDate(appointment.startAt)}.ics`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Head price: the real quote for this date once it arrives, a same-rule estimate meanwhile.
  const quote = service && avail.key === availKey ? avail.quote : undefined;
  const base = quote?.basePriceCents ?? service?.basePriceCents ?? 0;
  const headPrice = service ? quote?.priceCents ?? estimatePrice(service, date) : 0;
  const duration = quote?.durationMinutes ?? service?.durationMinutes ?? 0;
  const [pulse, setPulse] = useState(0);
  const lastPrice = useRef<{ id: string; price: number } | null>(null);
  useEffect(() => {
    if (!service) return;
    const prev = lastPrice.current;
    if (open && prev && prev.id === service.serviceId && prev.price !== headPrice) setPulse((n) => n + 1);
    lastPrice.current = { id: service.serviceId, price: headPrice };
  }, [headPrice, service, open]);

  // Directional step change: back to the top of the sheet and focus on the step's first control.
  useEffect(() => {
    if (!open || !dir) return;
    const d = document.querySelector<HTMLDialogElement>('dialog[aria-labelledby="booking-title"]');
    if (!d) return;
    d.scrollTop = 0;
    d.querySelector<HTMLElement>(step === "confirm" ? `.${s.backFlow}` : step === "success" ? `.${s.actions} .${s.primary}` : `.${s.close}`)?.focus({ preventScroll: true });
  }, [step, dir, open]);

  const barberOf = (id?: string) => barbers.find((b) => b.id === id);
  const assigned = barberOf(barber === "any" ? slot?.barberIds[0] : barber);
  const eligible = packages.list.filter((p) => service && slot && p.status === "ACTIVE" && p.remainingCredits > 0 && p.package.serviceId === service.serviceId && Date.parse(p.expiresAt) > Date.parse(slot.startAt))
    .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));
  const t = today();
  const discountToday = service && promoOn(service, date) && headPrice < base;

  const schedule = service && <>
    {notice && <div className={s.notice} role="alert">{notice}</div>}
    <div className={s.sectionLabel}><h3>Escolha o profissional</h3><span className={s.muted}>Do seu jeito.</span></div>
    <div className={s.barbers} role="group" aria-label="Profissional">
      {barbers.map((b) => <button type="button" key={b.id} className={s.barber} aria-pressed={barber === b.id} onClick={() => { setBarber(b.id); setSlot(null); setNotice(""); }}>
        <BarberPortrait name={b.displayName} photo={barberPhoto(b)} /><strong>{b.displayName}</strong><small>Barbeiro</small>
      </button>)}
      <button type="button" className={s.barber} aria-pressed={barber === "any"} onClick={() => { setBarber("any"); setSlot(null); setNotice(""); }}>
        <DuoIcon /><strong>Qualquer disponível</strong><small>Mais possibilidades</small>
      </button>
    </div>
    <div className={s.sectionLabel}><h3>Data do atendimento</h3>
      <button type="button" className={s.calendarTrigger} aria-haspopup="dialog" onClick={() => { const [y, m] = date.split("-").map(Number); setCalMonth({ y, m: m - 1 }); setCalOpen(true); }}>Calendário mensal</button>
    </div>
    <div className={s.week} aria-label="Próximos sete dias">
      {Array.from({ length: 7 }, (_, i) => addDays(strip, i)).map((d) => {
        const special = !!promoOn(service, d);
        return <button type="button" key={d} className={s.day} disabled={d < t} aria-pressed={date === d} aria-label={`${dateLabel(d)}${special ? ", tarifa especial" : ""}`} onClick={() => chooseDate(d)}>
          <span>{WEEKDAYS[dow(d)]}</span><strong>{dayOfMonth(d)}</strong><small>{special ? "·" : ""}</small>
        </button>;
      })}
    </div>
    <p className={s.dateNote} aria-live="polite">{dateLabel(date)}{discountToday && <> · Desconto automático <span key={`${date}-${pulse}`} className={`${s.tag} ${s.pop}`}>-{pct(base, headPrice)}%</span></>}</p>
    <div className={s.sectionLabel}><h3>Escolha seu horário</h3><span className={s.muted}>{duration} min de cuidado</span></div>
    <div aria-live="polite" aria-busy={avail.loading}>
      {avail.loading && avail.key !== availKey ? <div className={s.slots} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} className={s.skeleton} style={{ height: 48, marginBottom: 0 }} />)}</div>
        : avail.error ? <div className={`${s.notice} ${s.noticeRow}`} role="alert"><span>{avail.error}</span><button type="button" className={s.ghost} onClick={() => setRefresh((n) => n + 1)}>Tentar novamente</button></div>
        : !avail.slots.length ? <p className={s.empty}>Sem horários livres nesta data. Escolha outro dia ou profissional.</p>
        : [["Manhã", (h: number) => h < 12], ["Tarde & Noite", (h: number) => h >= 12]].map(([label, test]) => {
          const items = avail.slots.filter((x) => (test as (h: number) => boolean)(Number(x.time.slice(0, 2))));
          return items.length ? <div className={s.slotsGroup} key={label as string}>
            <p className={s.slotsTitle}>{label as string} · {items.length} horário{items.length === 1 ? "" : "s"}</p>
            <div className={s.slots}>{items.map((x) => <button type="button" key={x.startAt} className={s.slot} aria-label={`Reservar ${x.time} com ${barberOf(x.barberIds[0])?.displayName ?? "a equipe"}`} onClick={() => chooseSlot(x)}><span>{x.time}</span></button>)}</div>
          </div> : null;
        })}
    </div>
    <p className={`${s.fine} ${s.formNote}`}>Ao escolher um horário, você confere os detalhes antes de confirmar.</p>
  </>;

  const recap = (who: { name: string; photo: string | null }, lines: { name: string; minutes: number; price: React.ReactNode; when: string; time: string }) => <div className={s.recap}>
    <div className={s.recapPerson}><BarberPortrait name={who.name} photo={who.photo} size={44} /><div><strong>{who.name}</strong><p className={s.fine}>Barbeiro</p></div></div>
    <div className={s.recapDetail}>
      <span>{lines.name}<br /><span className={s.muted}>{lines.minutes} minutos</span></span><span className={s.headPrice} style={{ justifyContent: "flex-end" }}>{lines.price}</span>
      <span className={s.muted}>{lines.when}</span><span className={s.mono}>{lines.time}</span>
    </div>
    <div className={s.recapLine}>{ADDRESS}<br />Pagamento presencial na barbearia. Sem cobrança online.</div>
  </div>;

  const chosen = eligible.find((p) => p.id === credit);
  const confirmStep = service && slot && <>
    <button type="button" className={s.backFlow} onClick={() => { go("schedule"); setNotice(""); }} disabled={busy}>Voltar aos horários</button>
    <h2>Está tudo certo?</h2>
    <p className={`${s.fine} ${s.formNote}`}>Confira sua escolha e confirme seu momento.</p>
    {recap({ name: assigned?.displayName ?? "Equipe Minimal", photo: assigned ? barberPhoto(assigned) : null }, {
      name: service.name, minutes: duration, when: dateLabel(date), time: slot.time,
      price: chosen ? <><del>{money(headPrice)}</del><span className={s.tag}>1 crédito do pacote</span></> : <Price base={base} price={headPrice} />,
    })}
    {notice && <div className={s.notice} role="alert">{notice}</div>}
    {user ? <>
      <div className={s.who}><span>Reservando como <strong>{user.name || user.email}</strong></span><span className={s.muted}>{user.email && user.name ? user.email : ""}</span></div>
      {packages.loading && <p className={`${s.fine} ${s.formNote}`} role="status">Consultando seus créditos de pacote…</p>}
      {packages.error && <div className={`${s.notice} ${s.noticeRow}`}><span>Não foi possível consultar seus pacotes agora.</span><button type="button" className={s.ghost} onClick={() => setPackages({ loading: false, list: [], error: false })}>Ignorar</button></div>}
      {eligible.length > 0 && <label className={s.credit}>
        <input type="checkbox" checked={!!credit} onChange={(e) => setCredit(e.target.checked ? eligible[0].id : "")} disabled={busy} />
        <span>Usar crédito do meu pacote<small>{eligible[0].package.name} · {eligible[0].remainingCredits} de {eligible[0].totalCredits} créditos · válido até {shortDate(eligible[0].expiresAt)}</small></span>
      </label>}
      <div className={s.actions}>
        <button type="button" className={`${s.primary} ${s.wide}`} disabled={busy} onClick={() => confirm(user)}>{busy && <span className={s.spinner} aria-hidden="true" />}{busy ? "Confirmando…" : "Confirmar agendamento"}</button>
      </div>
    </> : <>
      <p className={`${s.fine} ${s.formNote}`}>Entre ou crie sua conta para reservar. Seu horário fica guardado.</p>
      <AuthPanel googleEnabled={googleEnabled} callbackUrl="/agendar?resume=1" labels={{ login: "Entrar e confirmar", register: "Criar conta e confirmar" }}
        onAuthenticated={async (who) => { setUser(who); await confirm(who); }} />
    </>}
  </>;

  const success = appointment && (() => {
    const b = barberOf(appointment.barberId);
    return <>
      <CheckMark />
      <p className={s.eyebrow}>Horário reservado</p>
      <h2 style={{ marginTop: 10 }}>Reserva Confirmada</h2>
      <p className={s.muted} style={{ marginTop: 14 }}>{firstName(user?.name) ? `${firstName(user?.name)}, seu` : "Seu"} horário está reservado. Aguardamos você na Minimal Barbearia.</p>
      {recap({ name: appointment.barber.displayName, photo: b ? barberPhoto(b) : null }, {
        name: appointment.services.map((x) => x.serviceNameSnapshot).join(" + "), minutes: appointment.totalDurationMinutes,
        when: dateLabel(zonedDate(appointment.startAt)), time: zonedTime(appointment.startAt),
        price: <>{appointment.clientPackageId && <span className={s.tag}>1 crédito do pacote</span>}<span className={s.price}>{money(appointment.totalPriceCents)}</span></>,
      })}
      <p className={s.fine}>Chegue com 5 minutos de antecedência.</p>
      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={downloadIcs}>Baixar lembrete .ics</button>
        <a href="/minha-conta">Ver em Minha Conta</a>
        <button type="button" onClick={() => { setStep("schedule"); setDir(null); setSlot(null); setAppointment(null); setCredit(""); setOpen(false); }}>Novo agendamento</button>
      </div>
    </>;
  })();

  const cal = monthDays(calMonth.y, calMonth.m);
  const [ty, tm] = t.split("-").map(Number);

  return <div className={s.root} style={v2Fonts}>
    <TopBar accountHref={accountHref(user)} />
    <main className={s.layout} id="conteudo">
      <section className={s.intro}>
        <p className={s.eyebrow}>Seu tempo. Seu estilo.</p>
        <h1>Reserve seu <em>momento.</em></h1>
        <p className={s.lead}><span className={s.desktopCopy}>O cuidado começa na escolha.<br />Encontre seu serviço e deixe o resto com a gente.</span><span className={s.mobileCopy}>Escolha seu serviço. A gente cuida do resto.</span></p>
        <div className={s.rule} />
        {offer && <div className={s.offer}>
          <span className={s.desktopCopy}><strong>{offer.days} · Até {offer.max}% OFF</strong><span>Em {offer.count} serviços. O desconto entra automaticamente na data escolhida.</span></span>
          <span className={s.mobileCopy}>{offer.days} · Até {offer.max}% OFF em {offer.count} serviços</span>
        </div>}
        <div className={s.studio}><span className={s.eyebrow}>Minimal Barbearia</span><span>Rua Fernão Dias, 308A · Centro<br />Perdões, Minas Gerais</span><span>Seg–Sex 08h–20h · Sáb 08h–18h<br />Domingo fechado</span></div>
      </section>
      <section aria-label="Catálogo de serviços">
        <label className={s.srOnly} htmlFor="service-search">Buscar serviço</label>
        <input id="service-search" className={s.search} type="search" placeholder="Buscar corte, barba, cuidados…" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        {load === "loading" && <div style={{ marginTop: 18 }} role="status" aria-label="Carregando serviços">{Array.from({ length: 5 }, (_, i) => <div key={i} className={s.skeleton} />)}</div>}
        {load === "error" && <div className={`${s.notice} ${s.noticeRow}`} role="alert"><span>{loadError}</span><button type="button" className={s.ghost} onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button></div>}
        {load === "ready" && <>
          {!term && spotlight.length > 0 && <section className={s.spot} aria-labelledby="spot-title">
            <div className={s.spotHead}><h2 id="spot-title" className={s.eyebrow}>Mais pedidos</h2><span className={s.muted}>Um toque para reservar</span></div>
            <div className={s.spotTrack}>{spotlight.map((x) => {
              const promo = recurringPromo(x);
              return <button type="button" key={x.serviceId} className={s.spotCard} aria-haspopup="dialog" onClick={(e) => openFlow(x, e.currentTarget)}
                aria-label={`${x.name} · ${x.durationMinutes} min · ${money(x.basePriceCents)}${promo ? ` · ${daysLabel(promo.daysOfWeek)} ${money(promo.promoPriceCents)} (-${pct(x.basePriceCents, promo.promoPriceCents)}%)` : ""}`}>
                <ServiceIcon name={x.name} category={x.category} />
                <span className={s.spotTop}><span className={s.spotRank}>{x.category}</span><span className={s.spotName}>{x.name}</span></span>
                <span className={s.spotFoot}><span className={s.meta}><ClockIcon />{x.durationMinutes} min</span>
                  <span className={s.val}>{promo && <span className={s.tag}>-{pct(x.basePriceCents, promo.promoPriceCents)}%</span>}<span className={s.price}>{money(x.basePriceCents)}</span></span></span>
              </button>;
            })}</div>
          </section>}
          <nav ref={navRef} className={s.filters} aria-label="Filtrar categoria">
            <span ref={indRef} className={s.filterInd} aria-hidden="true" />
            {["Todos", ...categories].map((c) => <button type="button" key={c} aria-pressed={category === c} onClick={(e) => pickCategory(c, e.currentTarget)}>{c}</button>)}
          </nav>
          <div key={anim} aria-live="polite">
            {(() => {
              let n = 0;
              const groups = categories.map((cat) => {
                const items = catalog.filter((x) => x.category === cat && (category === "Todos" || category === cat) && fold(x.name).includes(term));
                return items.length ? <section className={s.group} key={cat}>
                  <div className={s.groupHead}><h2>{cat}</h2><span>{String(items.length).padStart(2, "0")} serviço{items.length === 1 ? "" : "s"}</span></div>
                  {items.map((x) => {
                    const promo = recurringPromo(x), general = generalPrice(x);
                    return <button type="button" key={x.serviceId} className={`${s.service} ${anim ? s.enter : ""}`} style={{ "--i": Math.min(n++, 12) } as React.CSSProperties} aria-haspopup="dialog" onClick={(e) => openFlow(x, e.currentTarget)}>
                      <ServiceIcon name={x.name} category={x.category} />
                      <span className={s.serviceCopy}><span className={s.serviceName}>{x.name}</span><span className={s.serviceMeta}><ClockIcon />{x.durationMinutes} min</span></span>
                      <span className={s.servicePrice}>
                        {general !== null ? <span className={s.servicePromo}><del>{money(x.basePriceCents)}</del><span className={s.price}>{money(general)}</span></span> : <span className={s.price}>{money(x.basePriceCents)}</span>}
                        {promo ? <span className={s.servicePromo}><span>{daysLabel(promo.daysOfWeek)}<span className={s.promoVal}> {money(promo.promoPriceCents)}</span></span><span className={s.tag}>-{pct(x.basePriceCents, promo.promoPriceCents)}%</span></span>
                          : general !== null && <span className={s.tag}>-{pct(x.basePriceCents, general)}%</span>}
                      </span>
                      <GoIcon />
                    </button>;
                  })}
                </section> : null;
              });
              return groups.some(Boolean) ? groups : <p className={s.empty}>Nenhum serviço encontrado. Tente outro nome ou categoria.</p>;
            })()}
          </div>
        </>}
        <noscript><p className={s.notice}>Ative o JavaScript para ver os serviços e a agenda. Para falar com a Minimal: (35) 99881-0820.</p></noscript>
      </section>
    </main>
    <footer className={s.footer}><span>Minimal Barbearia · Perdões, MG</span><span>Pagamento presencial na barbearia · Sem cobrança online</span></footer>

    <Sheet open={open} onClose={closed} labelledBy="booking-title" head={service && <>
      <ServiceIcon name={service.name} category={service.category} />
      <div className={s.copy}>
        <p className={s.eyebrow}>Seu serviço. Seu momento.</p>
        <h2 id="booking-title">{service.name}</h2>
        <span className={`${s.muted} ${s.mono}`} style={{ fontSize: 10 }}>{duration} min</span>{" "}&nbsp;
        <span key={pulse} className={`${s.headPrice} ${pulse ? s.pulse : ""}`} aria-live="polite"><Price base={base} price={headPrice} /></span>
      </div>
    </>}>
      <div key={step} className={`${s.dialogBody} ${dir === "fwd" ? s.stepFwd : dir === "back" ? s.stepBack : ""}`}>
        {step === "schedule" ? schedule : step === "confirm" ? confirmStep : success}
      </div>
    </Sheet>

    <Sheet open={calOpen} onClose={() => setCalOpen(false)} labelledBy="calendar-title" className={s.calendar} head={<div className={s.copy}><p className={s.eyebrow}>Escolher outra data</p><h2 id="calendar-title">Calendário mensal</h2></div>}>
      <div className={s.dialogBody}>
        <div className={s.calNav}>
          <button type="button" disabled={calMonth.y === ty && calMonth.m === tm - 1} onClick={() => setCalMonth(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))}>Anterior</button>
          <strong>{calOpen ? monthLabel(calMonth.y, calMonth.m) : ""}</strong>
          <button type="button" onClick={() => setCalMonth(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))}>Próximo</button>
        </div>
        <div className={s.weekdays} aria-hidden="true">{["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}</div>
        {calOpen && <div className={s.calGrid}>
          {Array.from({ length: cal.lead }, (_, i) => <span key={`x${i}`} />)}
          {cal.days.map((d) => <button type="button" key={d} className={s.calDay} disabled={d < t} aria-pressed={date === d} aria-label={dateLabel(d)}
            onClick={() => { setStrip(d); chooseDate(d); setCalOpen(false); }}>{dayOfMonth(d)}{service && promoOn(service, d) && <small>·</small>}</button>)}
        </div>}
        {offer && <p className={`${s.fine} ${s.formNote}`}>{offer.days} · Tarifas especiais nos serviços participantes.</p>}
      </div>
    </Sheet>
  </div>;
}
