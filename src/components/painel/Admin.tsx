"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dateTime, localDate, money } from "@/components/booking/client-api";
import { utcToZoned, zonedToUtc } from "@/lib/booking/time";
import { Button, Editor, check, num, request, text, type Field, type Option, type Values } from "./controls";
import s from "./panel.module.css";
type Item = { id: string; name?: string; title?: string; displayName?: string; isActive?: boolean; [key: string]: unknown };
type Credit = { id: string; client: { name: string | null; email: string }; package: { name: string }; remainingCredits: number; totalCredits: number; expiresAt: string; status: string; usageLogs: { id: string; delta: number; reason: string; createdAt: string }[] };
type Client = { id: string; name: string | null; email: string };
type Summary = { appointments: number; completed: number; noShows: number; activePackages: number; estimatedRevenueCents: number };
const promotionDays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"].map((day, i) => check(`promoDay${i}`, day));
const initialService = { name:"",category:"Cabelo",description:"",price:"35",durationMinutes:30,sortOrder:0,isActive:true };
const priceField = { ...num("price","Preço (R$)",0,100000,"0.01") };
function toLocal(value: unknown) { const parts = utcToZoned(new Date(String(value))); return `${parts.date}T${parts.time}`; }
function toInstant(value: unknown) { const [date,time] = String(value).split("T"); return zonedToUtc(date,time).toISOString(); }
function valuesFor(item: Item, fields: Field[]): Values {
  return Object.fromEntries(fields.map(f => [f.key, f.key.startsWith("promoDay") ? (item.daysOfWeek as number[] | undefined)?.includes(Number(f.key.slice(8))) ?? false : f.key === "price" ? Number(item.priceCents)/100 : f.key === "startsAt" || f.key === "endsAt" ? toLocal(item[f.key]) : f.key === "discountValue" && item.discountType === "FIXED_PRICE" ? Number(item.discountValue)/100 : item[f.key] ?? (f.type === "checkbox" ? false : "")])) as Values;
}
export function Admin({ tab }: { tab: string }) {
  const router = useRouter();
  const [items,setItems] = useState<Item[]>([]), [services,setServices] = useState<Item[]>([]), [packages,setPackages] = useState<Item[]>([]), [credits,setCredits] = useState<Credit[]>([]), [settings,setSettings] = useState<Values | null>(null);
  const [date,setDate] = useState(localDate()), [summary,setSummary] = useState<Summary | null>(null), [loading,setLoading] = useState(true), [error,setError] = useState("");
  const kind = tab === "Serviços" ? "services" : tab === "Promoções" ? "promotions" : tab === "Pacotes & Créditos" ? "packages" : "team";
  async function load(signal?: AbortSignal) {
    setLoading(true); setError("");
    try {
      if (tab === "Resumo Operacional") { const r = await request<{ summary:Summary }>(`/api/admin/summary?date=${date}`,"GET",undefined,signal); setSummary(r.summary); }
      else {
        const results = await Promise.all([request<Record<string, Item[]>>(`/api/admin/${kind}`,"GET",undefined,signal), request<{ services:Item[] }>("/api/admin/services","GET",undefined,signal), ...(kind === "packages" ? [request<{ clientPackages:Credit[] }>("/api/admin/client-packages","GET",undefined,signal)] : []), ...(kind === "team" ? [request<{ settings:Values }>("/api/admin/settings","GET",undefined,signal)] : [])]);
        const loaded = (results[0] as Record<string,Item[]>)[kind];
        setItems(kind === "promotions" ? loaded.sort((a,b) => String(b.startsAt).localeCompare(String(a.startsAt)) || a.id.localeCompare(b.id)) : loaded);
        setServices((results[1] as { services:Item[] }).services);
        if (kind === "packages") { setPackages((results[0] as Record<string,Item[]>).packages); setCredits((results[2] as { clientPackages:Credit[] }).clientPackages); }
        if (kind === "team") setSettings((results[2] as { settings:Values }).settings);
      }
    } catch(e) { if (!signal?.aborted) setError(e instanceof Error ? e.message : "Falha ao carregar gestão."); } finally { if (!signal?.aborted) setLoading(false); }
  }
  useEffect(() => { const c = new AbortController(); void load(c.signal); return () => c.abort(); }, [tab,date]);
  const serviceOptions: Option[] = services.map(i => ({ value:i.id,label:String(i.name) }));
  const selectService: Field = { key:"serviceId",label:"Serviço",required:true,options:serviceOptions };
  const fields: Field[] = kind === "services" ? [text("name","Nome do serviço"),text("category","Categoria"),text("description","Descrição",false),priceField,num("durationMinutes","Duração (min)",5,480,"5"),num("sortOrder","Ordem",0,10000),check("isActive","Ativo")] : kind === "promotions" ? [text("title","Título da promoção"),text("description","Descrição",false),selectService,{ key:"discountType",label:"Tipo de desconto",required:true,options:[{ value:"FIXED_PRICE",label:"Preço fixo (R$)" },{ value:"PERCENT",label:"Percentual (%)" }] },{ ...num("discountValue","Valor promocional (R$) ou desconto (%)",0,100000,"0.01"),hint:"Preço fixo: valor final em reais. Percentual: desconto entre 0 e 100." },{ key:"startsAt",label:"Começa em (São Paulo)",type:"datetime-local",required:true },{ key:"endsAt",label:"Termina em (São Paulo)",type:"datetime-local",required:true },check("isActive","Ativo"),...promotionDays,check("showOnLanding","Mostrar na vitrine")] : kind === "packages" ? [text("name","Nome do pacote"),text("description","Descrição",false),selectService,priceField,num("validityDays","Validade (dias)",1,3650),num("totalCredits","Créditos",1,100),check("isActive","Ativo")] : [text("displayName","Nome exibido"),text("bio","Descrição profissional",false),text("avatarUrl","Foto (URL opcional)",false),num("sortOrder","Ordem",0,1000),check("isActive","Ativo")];
  const defaults: Values = kind === "services" ? initialService : kind === "promotions" ? { title:"",description:"",serviceId:serviceOptions[0]?.value ?? "",discountType:"PERCENT",discountValue:10,startsAt:`${localDate()}T00:00`,endsAt:`${localDate()}T23:59`,isActive:true,showOnLanding:true } : kind === "packages" ? { name:"",description:"",serviceId:serviceOptions[0]?.value ?? "",price:100,validityDays:30,totalCredits:4,isActive:true } : { name:"",email:"",password:"",phone:"",displayName:"",slug:"",bio:"",avatarUrl:"" };
  async function save(values: Values, id?: string) {
    const body: Record<string, unknown> = { ...values };
    if (kind === "services" || kind === "packages") { body.priceCents = Math.round(Number(body.price)*100); delete body.price; }
    if (kind === "promotions") {
      if (!Number.isInteger(Number(body.discountValue)) && body.discountType === "PERCENT") throw new Error("Informe um percentual inteiro.");
      body.discountValue = body.discountType === "FIXED_PRICE" ? Math.round(Number(body.discountValue)*100) : Number(body.discountValue);
      body.daysOfWeek = promotionDays.flatMap((f, i) => values[f.key] ? [i] : []);
      for (const f of promotionDays) delete body[f.key];
      body.startsAt = toInstant(body.startsAt); body.endsAt = toInstant(body.endsAt);
    }
    if (kind === "promotions" && !id && body.serviceId === "all") {
      const created: string[] = [];
      try {
        for (const service of services.filter(service => service.isActive)) {
          const result = await request<{ promotion: { id: string } }>("/api/admin/promotions","POST",{ ...body,serviceId:service.id });
          created.push(result.promotion.id);
        }
        if (!created.length) throw new Error("Cadastre ao menos um serviço ativo.");
      } catch(error) {
        await Promise.all(created.map(promotionId => request(`/api/admin/promotions/${promotionId}`,"DELETE")));
        throw error;
      }
    } else await request(`/api/admin/${kind}${id ? `/${id}` : ""}`,id ? "PATCH" : "POST",body);
    await load();
    if (kind === "team") router.refresh();
  }
  if (tab === "Resumo Operacional") return <section><h2>Resumo Operacional</h2><div className={s.toolbar}><label>Data do resumo<input type="date" value={date} required onChange={e => { if (e.target.value) setDate(e.target.value); }} /></label></div>{loading ? <p role="status">Carregando resumo…</p> : summary && <><dl className={s.metrics}>{[["Atendimentos",summary.appointments],["Concluídos",summary.completed],["Faltas",summary.noShows],["Pacotes ativos",summary.activePackages],["Presencial estimado",money(summary.estimatedRevenueCents)]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className={s.muted}>Atendimentos, conclusões e faltas da data selecionada. Pacotes ativos neste momento. Estimativa presencial soma apenas atendimentos concluídos, com os valores registrados na reserva e sem o serviço coberto por crédito; não representa conciliação de caixa.</p></>}{error && <p role="alert" className={s.error}>{error}<Button onClick={() => load()}>Tentar novamente</Button></p>}</section>;
  return <section><h2>{tab}</h2>{error && <p role="alert" className={s.error}>{error}<Button onClick={() => load()}>Tentar novamente</Button></p>}{loading ? <p role="status">Carregando gestão…</p> : <>
    <>{kind === "promotions" && <p className={s.muted}>Dias da semana no horário de São Paulo. Sem dias marcados, a oferta vale todos os dias da vigência.</p>}</><details><summary>{kind === "services" ? "Criar serviço" : kind === "promotions" ? "Criar promoção" : kind === "packages" ? "Criar pacote" : "Cadastrar barbeiro contratado"}</summary><Editor title={`Criar ${kind}`} fields={kind === "team" ? [text("name","Nome completo"),{ ...text("email","E-mail"),type:"email" },{ ...text("password","Senha inicial"),type:"password",hint:"Pelo menos 8 caracteres." },text("phone","Telefone",false),text("displayName","Nome exibido"),text("slug","Identificador (slug)"),text("bio","Descrição profissional",false),text("avatarUrl","Foto (URL opcional)",false)] : kind === "promotions" ? fields.map(f => f.key === "serviceId" ? { ...f,options:[{value:"all",label:"Todos os serviços ativos"},...serviceOptions] } : f) : fields} initial={defaults} submit={kind === "team" ? "Cadastrar barbeiro" : "Criar registro"} onSave={v => save(v)} /></details>
    {items.map(item => <details key={item.id}><summary><span><strong>{String(item.name ?? item.title ?? item.displayName)}</strong><span className={s.muted}> · {item.isActive ? "Ativo" : "Inativo"}{item.priceCents !== undefined && ` · ${money(Number(item.priceCents))}`}{kind === "promotions" && ` · ${services.find(service => service.id === item.serviceId)?.name ?? "Serviço"}`}</span></span></summary><Editor title={`Editar ${item.name ?? item.title ?? item.displayName}`} fields={fields} initial={valuesFor(item,fields)} onSave={v => save(v,item.id)} /></details>)}{!items.length && <p className={s.notice}>Nenhum registro. Cadastre o primeiro acima.</p>}
    {kind === "packages" && <><section className={s.section}><h3>Ativar pacote presencial para cliente</h3><p className={s.muted}>Registre somente uma compra realizada na barbearia.</p><Activate packages={packages} onDone={load} /></section><h3>Pacotes dos clientes & histórico de créditos</h3>{credits.map(c => <section className={s.section} key={c.id}><h3>{c.client.name ?? c.client.email} · {c.package.name}</h3><p>{c.remainingCredits} de {c.totalCredits} créditos · validade {dateTime(c.expiresAt)} · {({ACTIVE:"Ativo",EXHAUSTED:"Sem créditos",EXPIRED:"Expirado",CANCELLED:"Cancelado"} as Record<string,string>)[c.status]}</p><Editor title={`Ajustar créditos de ${c.client.name}`} fields={[num("delta","Ajuste de créditos (+ estorno / − abate)",-100,100),text("reason","Motivo do ajuste")]} initial={{ delta:-1,reason:"" }} submit="Registrar ajuste de créditos" onSave={async v => { await request(`/api/admin/client-packages/${c.id}/adjust`,"POST",v); await load(); }} /><details><summary>Histórico de créditos ({c.usageLogs.length})</summary><ol>{c.usageLogs.map(log => <li className={s.row} key={log.id}><div><strong>{log.delta > 0 ? "+" : ""}{log.delta} crédito(s)</strong> · {log.reason}<p className={s.muted}>{dateTime(log.createdAt)}</p></div></li>)}</ol></details></section>)}{!credits.length && <p className={s.muted}>Nenhum pacote de cliente registrado.</p>}</>}
    {kind === "team" && settings && <section className={s.section}><h3>Regras de agendamento</h3><Editor title="Configurações da barbearia" fields={[num("slotIntervalMinutes","Intervalo da grade (min)",5,240,"5"),num("minBookingLeadMinutes","Antecedência para agendar (min)",0,43200),num("minCancelLeadMinutes","Antecedência para cancelar (min)",0,43200)]} initial={{ slotIntervalMinutes:settings.slotIntervalMinutes,minBookingLeadMinutes:settings.minBookingLeadMinutes,minCancelLeadMinutes:settings.minCancelLeadMinutes }} submit="Salvar regras" onSave={async v => { await request("/api/admin/settings","PATCH",v); await load(); }} /></section>}
  </>}</section>;
}
function Activate({ packages,onDone }: { packages:Item[]; onDone:() => Promise<void> }) {
  const [term,setTerm] = useState(""), [clients,setClients] = useState<Client[]>([]), [error,setError] = useState(""), [busy,setBusy] = useState(false);
  return <><form className={s.form} onSubmit={async e => { e.preventDefault(); setBusy(true); setError(""); try { setClients((await request<{clients:Client[]}>(`/api/admin/clients?q=${encodeURIComponent(term)}`)).clients); } catch(e) { setError(e instanceof Error ? e.message : "Falha ao buscar."); } finally { setBusy(false); } }}><label>Buscar cliente por nome ou e-mail<input value={term} onChange={e => setTerm(e.target.value)} required maxLength={80} /></label><div><Button busy={busy}>Buscar cliente</Button></div></form>{error && <p role="alert" className={s.error}>{error}</p>}{clients.length ? <Editor key={clients.map(c => c.id).join()} title="Ativar pacote" fields={[{key:"clientId",label:"Cliente encontrado",required:true,options:clients.map(c => ({value:c.id,label:`${c.name ?? "Cliente"} · ${c.email}`}))},{key:"packageId",label:"Pacote presencial",required:true,options:packages.filter(p => p.isActive).map(p => ({value:p.id,label:String(p.name)}))},text("notes","Observação da compra",false)]} initial={{clientId:clients[0].id,packageId:packages.find(p => p.isActive)?.id ?? "",notes:""}} submit="Ativar pacote presencial" onSave={async v => { await request("/api/admin/client-packages","POST",v); await onDone(); }} /> : <p className={s.muted}>Busque e selecione um cliente cadastrado.</p>}</>;
}
