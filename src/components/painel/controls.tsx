"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import s from "./panel.module.css";
export type Values = Record<string, string | number | boolean | null>;
export type Option = { value: string; label: string };
export type Field = { key: string; label: string; type?: string; required?: boolean; min?: number; max?: number; step?: string; options?: Option[]; hint?: string };

export async function request<T>(url: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { method, cache: "no-store", signal, ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  if (response.status === 204) return undefined as T;
  const data = await response.json();
  if (!response.ok) throw new Error([data.error?.message ?? "Não foi possível concluir.", ...(data.error?.issues ?? []).map((i: { path: string; message: string }) => `${i.path}: ${i.message}`)].join(" "));
  return data as T;
}
export function Button({ busy, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return <button {...props} disabled={busy || props.disabled} aria-busy={busy || undefined}>{busy && <span aria-hidden className={s.spinner} />}{children}</button>;
}
export function Editor({ title, fields, initial = {}, submit = "Salvar alterações", onSave, onDone }: { title: string; fields: Field[]; initial?: Values; submit?: string; onSave: (values: Values) => Promise<unknown>; onDone?: () => void }) {
  const [values, setValues] = useState<Values>(initial), [busy, setBusy] = useState(false), [error, setError] = useState(""), [saved, setSaved] = useState(false);
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setSaved(false);
    try { await onSave(values); setSaved(true); onDone?.(); } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível salvar."); } finally { setBusy(false); }
  }
  return <form className={s.form} onSubmit={save} aria-label={title} aria-busy={busy}>
    <div className={s.grid}>{fields.map(field => <label key={field.key} className={field.type === "checkbox" ? s.check : undefined}>
      {field.type === "checkbox" ? <><input type="checkbox" aria-label={field.label} checked={!!values[field.key]} onChange={e => { setValues({ ...values, [field.key]: e.target.checked }); setSaved(false); }} />{field.label}</> : <>{field.label}{field.options ? <select aria-label={field.label} required={field.required} value={String(values[field.key] ?? "")} onChange={e => setValues({ ...values, [field.key]: e.target.value })}><option value="">Selecione</option>{field.options.map(o => <option value={o.value} key={o.value}>{o.label}</option>)}</select> : <input aria-label={field.label} type={field.type ?? "text"} required={field.required} min={field.min} max={field.max} step={field.step} value={String(values[field.key] ?? "")} onChange={e => { setValues({ ...values, [field.key]: field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value }); setSaved(false); }} />}{field.hint && <span className={s.muted}>{field.hint}</span>}</>}
    </label>)}</div>{error && <p role="alert" className={s.error}>{error}</p>}{saved && <p role="status">Alterações salvas.</p>}<div><Button className={s.primary} busy={busy} type="submit">{submit}</Button></div>
  </form>;
}
export function Modal({ title, children }: { title: string; children: (close: () => void) => ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <><Button className={s.primary} onClick={() => dialog.current?.showModal()}>{title}</Button><dialog className={s.dialog} ref={dialog} aria-label={title}><h2>{title}</h2>{children(() => dialog.current?.close())}<div className={s.actions}><Button onClick={() => dialog.current?.close()}>Fechar</Button></div></dialog></>;
}
/** Controlled rounded modal (bottom-sheet under 768px). Content mounts only while open, so forms start fresh. */
export function Sheet({ open, title, onClose, children, eyebrow }: { open: boolean; title: string; onClose: () => void; children: ReactNode; eyebrow?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dialog.current; if (!d) return; if (open && !d.open) d.showModal(); else if (!open && d.open) d.close(); }, [open]);
  return <dialog className={s.dialog} ref={dialog} aria-label={title} onClose={onClose} onClick={e => {
    if (e.target !== e.currentTarget) return; const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close(); // backdrop only
  }}>{open && <><span className={s.grabber} aria-hidden /><div className={s.sheetHead}><div>{eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}<h2>{title}</h2></div><Button className={s.close} aria-label="Fechar" onClick={() => dialog.current?.close()}>✕</Button></div>{children}</>}</dialog>;
}
export const text = (key: string, label: string, required = true): Field => ({ key, label, required });
export const num = (key: string, label: string, min = 0, max = 100000, step = "1"): Field => ({ key, label, type: "number", required: true, min, max, step });
export const check = (key: string, label: string): Field => ({ key, label, type: "checkbox" });
