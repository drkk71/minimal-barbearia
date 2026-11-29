"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { api, ApiError, errorMessage, localDate, money, shortDate, type Appointment, type ClientPackage } from "./client-api";
import { dateLabel, zonedDate, zonedTime } from "./booking-utils";
import { ConversionShell } from "./ConversionShell";
import { ServiceIcon } from "./ServiceIcon";
import { Sheet } from "./Sheet";
import { TimePicker } from "./TimePicker";
import b from "./booking.module.css";
import s from "./conversion.module.css";

const statusLabels: Record<string, string> = { ACTIVE: "Ativo", EXPIRED: "Expirado", EXHAUSTED: "Sem créditos", CANCELLED: "Cancelado", CONFIRMED: "Confirmado", IN_PROGRESS: "Em atendimento", COMPLETED: "Concluído", NO_SHOW: "Não compareceu" };
const TABS = ["Próximos", "Meus Pacotes", "Histórico"] as const;
type Tab = (typeof TABS)[number];

export function ClientAccount({ name, userId, staff = false }: { name: string; userId: string; staff?: boolean }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [tab, setTab] = useState<Tab>("Próximos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [action, setAction] = useState<{ kind: "cancel" | "reschedule"; appointment: Appointment }>();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [date, setDate] = useState(localDate());
  const [startAt, setStartAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    Promise.all([api<{ appointments: Appointment[] }>("/api/appointments"), api<{ packages: ClientPackage[] }>("/api/me/packages")]).then(([a, p]) => {
      if (active) { setAppointments(a.appointments.filter((x) => x.clientId === userId)); setPackages(p.packages); }
    }).catch((e) => { if (active) setError(errorMessage(e)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision, userId]);

  function open(kind: "cancel" | "reschedule", appointment: Appointment) {
    setAction({ kind, appointment }); setDate(zonedDate(appointment.startAt)); setStartAt(""); setDialogError(""); setNotice(""); setSheetOpen(true);
  }
  async function submit() {
    if (!action || busy) return;
    setBusy(true); setDialogError("");
    try {
      const response = await api<{ creditRefunded?: boolean }>(`/api/appointments/${action.appointment.id}/${action.kind}`, action.kind === "cancel" ? {} : { startAt });
      setNotice(action.kind === "cancel" ? `Agendamento cancelado.${response.creditRefunded ? " O crédito voltou para o seu pacote." : ""}` : "Agendamento remarcado. Confira o novo horário abaixo.");
      setSheetOpen(false); setRevision((n) => n + 1);
    } catch (e) {
      if (e instanceof ApiError && e.code === "SLOT_UNAVAILABLE") { setStartAt(""); setRefresh((n) => n + 1); setDialogError("Esse horário acabou de ser ocupado. Escolha outro na agenda atualizada."); }
      else if (e instanceof ApiError && e.code === "PACKAGE_EXPIRED") setDialogError("O pacote não vale para a nova data. Escolha um horário antes do vencimento ou fale com a barbearia.");
      else setDialogError(errorMessage(e));
    } finally { setBusy(false); }
  }

  const now = Date.now();
  const upcoming = appointments.filter((a) => Date.parse(a.startAt) >= now && ["CONFIRMED", "IN_PROGRESS"].includes(a.status)).sort((x, y) => Date.parse(x.startAt) - Date.parse(y.startAt));
  const history = appointments.filter((a) => !upcoming.includes(a)).sort((x, y) => Date.parse(y.startAt) - Date.parse(x.startAt));
  const activePackages = packages.filter((p) => p.status === "ACTIVE");
  const list = tab === "Próximos" ? upcoming : history;
  const serviceNames = (a: Appointment) => a.services.map((x) => x.serviceNameSnapshot).join(" + ");

  return <ConversionShell accountHref="/agendar" accountLabel="Agendar">
    <section className={s.hero}>
      <p className={b.eyebrow}>Seu espaço · Minimal Barbearia</p>
      <h1>Olá, <em>{name}.</em></h1>
      <p className={s.lead}>Seus próximos cuidados e créditos, em um só lugar.</p>
      <div className={s.heroActions}>
        <a href="/agendar" className={b.primary}>Agendar horário</a>
        {staff && <a href="/painel" className={b.primary}>Abrir Painel</a>}
        <button type="button" className={s.ghostLink} onClick={() => signOut({ callbackUrl: "/entrar" })}>Sair da conta</button>
      </div>
    </section>

    <div className={s.tabs} role="tablist" aria-label="Seções da conta">
      {TABS.map((label) => <button type="button" role="tab" key={label} aria-selected={tab === label} onClick={() => setTab(label)}>
        {label}{label === "Próximos" && upcoming.length ? ` · ${upcoming.length}` : label === "Meus Pacotes" && activePackages.length ? ` · ${activePackages.length}` : ""}
      </button>)}
    </div>
    {notice && <p role="status" className={`${b.notice} ${s.success}`}>{notice}</p>}
    {error && <div className={`${b.notice} ${b.noticeRow}`} role="alert"><span>{error}</span><button type="button" className={b.ghost} onClick={() => setRevision((n) => n + 1)}>Tentar novamente</button></div>}

    {loading ? <div role="status" aria-label="Consultando sua conta">{Array.from({ length: 3 }, (_, i) => <div key={i} className={b.skeleton} style={{ height: 150 }} />)}</div> : !error && (tab === "Meus Pacotes" ? <section aria-label="Meus pacotes">
      <div className={s.sectionHead}><h2>Meus pacotes</h2><span>{String(activePackages.length).padStart(2, "0")} ativo{activePackages.length === 1 ? "" : "s"}</span></div>
      {!packages.length && <div className={s.emptyCard}>Você ainda não tem pacote. A compra e a ativação são feitas presencialmente na Minimal.</div>}
      {packages.map((p) => <article className={s.pkg} key={p.id}>
        <div className={s.pkgHead}><span className={s.pkgName}>{p.package.name}</span><span className={s.status} data-status={p.status}>{statusLabels[p.status] ?? p.status}</span></div>
        <p className={s.credits}>{p.remainingCredits}<small> / {p.totalCredits} créditos</small></p>
        <div className={s.bar} role="progressbar" aria-label={`Créditos de ${p.package.name}`} aria-valuemin={0} aria-valuemax={p.totalCredits} aria-valuenow={p.remainingCredits}><span style={{ width: `${(p.remainingCredits / Math.max(1, p.totalCredits)) * 100}%` }} /></div>
        <p className={b.fine} style={{ marginTop: 10 }}>Válido até {shortDate(p.expiresAt)}</p>
      </article>)}
    </section> : <section aria-label={tab}>
      <div className={s.sectionHead}><h2>{tab === "Próximos" ? "Próximos agendamentos" : "Histórico"}</h2><span>{String(list.length).padStart(2, "0")}</span></div>
      {list.map((a, i) => <article key={a.id} className={s.visit} style={{ "--i": Math.min(i, 8) } as React.CSSProperties} data-testid="appointment">
        <div className={s.visitTop}>
          <ServiceIcon name={a.services[0]?.serviceNameSnapshot ?? ""} category="" />
          <div><span className={s.visitName}>{serviceNames(a)}</span><span className={s.visitMeta}>{a.totalDurationMinutes} min · {a.barber.displayName}</span></div>
          <span className={s.status} data-status={a.status}>{statusLabels[a.status] ?? a.status}</span>
        </div>
        <dl className={s.facts}>
          <div><dt>Data</dt><dd>{dateLabel(zonedDate(a.startAt))}</dd></div>
          <div><dt>Horário</dt><dd className={b.mono}>{zonedTime(a.startAt)}</dd></div>
          <div><dt>Profissional</dt><dd>{a.barber.displayName}</dd></div>
          <div><dt>Pagamento</dt><dd>{a.clientPackageId ? `1 crédito${a.totalPriceCents ? ` + ${money(a.totalPriceCents)}` : ""}` : `${money(a.totalPriceCents)} no local`}</dd></div>
        </dl>
        {tab === "Próximos" && a.status === "CONFIRMED" && <div className={s.visitActions}>
          <button type="button" onClick={() => open("reschedule", a)}>Remarcar</button>
          <button type="button" className={s.danger} onClick={() => open("cancel", a)}>Cancelar</button>
        </div>}
      </article>)}
      {!list.length && <div className={s.emptyCard}>{tab === "Próximos" ? <>Nenhum horário reservado por enquanto.<br /><a href="/agendar">Escolher meu próximo cuidado</a></> : "Seus atendimentos anteriores e cancelados aparecem aqui."}</div>}
    </section>)}

    <Sheet open={sheetOpen} onClose={() => { if (!busy) setSheetOpen(false); }} labelledBy="action-title" head={action && <>
      <ServiceIcon name={action.appointment.services[0]?.serviceNameSnapshot ?? ""} category="" />
      <div className={b.copy}>
        <p className={b.eyebrow}>{action.kind === "cancel" ? "Cancelar horário" : "Remarcar horário"}</p>
        <h2 id="action-title">{serviceNames(action.appointment)}</h2>
        <span className={`${b.muted} ${b.mono}`} style={{ fontSize: 10 }}>{dateLabel(zonedDate(action.appointment.startAt))} · {zonedTime(action.appointment.startAt)} · {action.appointment.barber.displayName}</span>
      </div>
    </>}>
      {action && <div className={b.dialogBody}>
        {action.kind === "cancel" ? <>
          <h2>Cancelar este horário?</h2>
          <p className={b.muted} style={{ marginTop: 14 }}>Seu horário de {dateLabel(zonedDate(action.appointment.startAt))} às {zonedTime(action.appointment.startAt)} será liberado.{action.appointment.clientPackageId ? " O crédito usado volta para o seu pacote." : ""}</p>
        </> : <TimePicker date={date} barber={action.appointment.barberId} serviceIds={action.appointment.services.map((x) => x.serviceId)} selected={startAt}
          onDate={(d) => { setDate(d); setStartAt(""); }} onSelect={(slot) => setStartAt(slot.startAt)} refresh={refresh} />}
        {dialogError && <div role="alert" className={b.notice}>{dialogError}</div>}
        <div className={b.actions}>
          <button type="button" className={b.primary} disabled={busy || (action.kind === "reschedule" && !startAt)} onClick={submit}>{busy && <span className={b.spinner} aria-hidden="true" />}{busy ? "Aguarde…" : action.kind === "cancel" ? "Confirmar cancelamento" : "Confirmar novo horário"}</button>
          <button type="button" disabled={busy} onClick={() => setSheetOpen(false)}>Voltar para minha conta</button>
        </div>
      </div>}
    </Sheet>
  </ConversionShell>;
}
