"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { api, ApiError, dateTime, errorMessage, localDate, shortDate, type Appointment, type ClientPackage } from "./client-api";
import { ConversionShell } from "./ConversionShell";
import { Summary } from "./BookingFlow";
import { TimePicker } from "./TimePicker";
import s from "./conversion.module.css";

const statusLabels: Record<string, string> = { ACTIVE: "Ativo", EXPIRED: "Expirado", EXHAUSTED: "Sem créditos", CANCELLED: "Cancelado", CONFIRMED: "Confirmado", IN_PROGRESS: "Em atendimento", COMPLETED: "Concluído", NO_SHOW: "Não compareceu" };
export function ClientAccount({ name, userId }: { name: string; userId: string }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [tab, setTab] = useState("Próximos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [action, setAction] = useState<{ kind: "cancel" | "reschedule"; appointment: Appointment }>();
  const [date, setDate] = useState(localDate());
  const [startAt, setStartAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    Promise.all([api<{ appointments: Appointment[] }>("/api/appointments"), api<{ packages: ClientPackage[] }>("/api/me/packages")]).then(([a, p]) => {
      if (active) { setAppointments(a.appointments.filter((a) => a.clientId === userId)); setPackages(p.packages); }
    }).catch((error) => { if (active) setError(errorMessage(error)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision, userId]);
  useEffect(() => {
    if (action) dialog.current?.showModal();
    else dialog.current?.close();
  }, [action]);
  function open(kind: "cancel" | "reschedule", appointment: Appointment) {
    setAction({ kind, appointment }); setDate(localDate(new Date(appointment.startAt))); setStartAt(""); setDialogError("");
  }
  async function submit() {
    if (!action || busy) return;
    setBusy(true); setDialogError("");
    try {
      const response = await api<{ creditRefunded?: boolean }>(`/api/appointments/${action.appointment.id}/${action.kind === "cancel" ? "cancel" : "reschedule"}`, action.kind === "cancel" ? {} : { startAt });
      setNotice(action.kind === "cancel" ? `Agendamento cancelado.${response.creditRefunded ? " O crédito foi devolvido ao seu pacote." : ""}` : "Agendamento remarcado. Confira o novo horário abaixo.");
      setAction(undefined); setRevision((n) => n + 1);
    } catch (error) {
      if (error instanceof ApiError && error.code === "SLOT_UNAVAILABLE") { setStartAt(""); setRefresh((n) => n + 1); setDialogError("Este horário acabou de ser ocupado. Escolha outro na grade atualizada."); }
      else if (error instanceof ApiError && error.code === "PACKAGE_EXPIRED") setDialogError("O pacote não é válido para a nova data. Escolha um horário anterior ao vencimento ou fale com a barbearia.");
      else setDialogError(errorMessage(error));
    } finally { setBusy(false); }
  }
  const upcoming = appointments.filter((a) => new Date(a.startAt) >= new Date() && ["CONFIRMED", "IN_PROGRESS"].includes(a.status));
  const history = appointments.filter((a) => !upcoming.includes(a)).reverse();
  const activePackages = packages.filter((p) => p.status === "ACTIVE");
  return <ConversionShell><p className={s.eyebrow}>Seu espaço · Minimal Barbearia</p><h1 className={s.title}>Olá, {name}.</h1><p className={s.subtitle}>Seus próximos cuidados e créditos, em um só lugar.</p>
    <div className={s.actions}><a href="/agendar" className={s.primary}>Agendar meu horário</a><button className={s.button} onClick={() => signOut({ callbackUrl: "/entrar" })}>Sair da conta</button></div>
    <div className={s.filters} aria-label="Seções da conta">{["Próximos", "Meus Pacotes", "Histórico"].map((label) => <button className={s.chip} key={label} aria-pressed={tab === label} onClick={() => setTab(label)}>{label}</button>)}</div>
    {notice && <p role="status" className={`${s.notice} ${s.success}`}>{notice}</p>}
    {error && <div className={s.notice}><p role="alert" className={s.error}>{error}</p><button className={s.button} onClick={() => setRevision((n) => n + 1)}>Tentar novamente</button></div>}
    {loading ? <p role="status" className={s.notice}>Consultando sua conta…</p> : !error && <>
      {tab === "Meus Pacotes" ? <section><h2 className={s.title}>Meus Pacotes Ativos</h2>{!activePackages.length && <p className={s.notice}>Você ainda não tem um pacote ativo. A compra e a ativação são feitas presencialmente na Minimal.</p>}{packages.map((p) => <article className={s.panel} key={p.id}><h2>{p.package.name}</h2><p>{p.remainingCredits} de {p.totalCredits} créditos disponíveis</p><progress className={s.progress} aria-label={`Créditos de ${p.package.name}`} value={p.remainingCredits} max={p.totalCredits} /><p className={s.meta}>Validade: {shortDate(p.expiresAt)} · America/Sao_Paulo</p><p className={p.status === "ACTIVE" ? s.success : s.meta}>{statusLabels[p.status] ?? p.status}</p></article>)}</section> : <section><h2 className={s.title}>{tab === "Próximos" ? "Próximos Agendamentos" : "Histórico"}</h2>
        {(tab === "Próximos" ? upcoming : history).map((a) => <article key={a.id} className={s.panel} data-testid="appointment"><h2>{dateTime(a.startAt)}</h2><p className={a.status === "CANCELLED" ? s.error : s.meta}>{statusLabels[a.status] ?? a.status}</p><Summary appointment={a} />{tab === "Próximos" && a.status === "CONFIRMED" && <div className={s.actions}><button className={s.button} onClick={() => open("reschedule", a)}>Remarcar</button><button className={`${s.button} ${s.error}`} onClick={() => open("cancel", a)}>Cancelar</button></div>}</article>)}
        {!(tab === "Próximos" ? upcoming : history).length && <p className={s.notice}>{tab === "Próximos" ? "Nenhum horário reservado por enquanto. Escolha seu próximo cuidado." : "Seus atendimentos anteriores e cancelados aparecerão aqui."}</p>}
      </section>}
    </>}
    <dialog ref={dialog} className={s.dialog} aria-labelledby="action-title" onCancel={(event) => { if (busy) event.preventDefault(); else setAction(undefined); }} onClose={() => { if (!busy) setAction(undefined); }}>
      {action && <><h2 id="action-title">{action.kind === "cancel" ? "Cancelar este agendamento?" : "Escolha o novo horário"}</h2><p className={s.meta}>{action.appointment.services.map((s) => s.serviceNameSnapshot).join(" + ")} · {action.appointment.barber.displayName}</p>
        {action.kind === "cancel" ? <p>Seu horário de {dateTime(action.appointment.startAt)} será liberado. Se você usou crédito de pacote, ele será devolvido conforme a validade do pacote.</p> : <TimePicker date={date} barber={action.appointment.barberId} serviceIds={action.appointment.services.map((s) => s.serviceId)} selected={startAt} onDate={(d) => { setDate(d); setStartAt(""); }} onSelect={(slot) => setStartAt(slot.startAt)} refresh={refresh} />}
        {dialogError && <p role="alert" className={`${s.notice} ${s.error}`}>{dialogError}</p>}
        <div className={s.actions}><button className={s.primary} disabled={busy || (action.kind === "reschedule" && !startAt)} onClick={submit}>{busy ? "Aguarde…" : action.kind === "cancel" ? "Confirmar cancelamento" : "Confirmar remarcação"}</button><button className={s.button} disabled={busy} onClick={() => setAction(undefined)}>Voltar para minha conta</button></div>
      </>}
    </dialog>
  </ConversionShell>;
}
