import { useId } from "react";
import { ICONS, iconKeyFor } from "./service-icons";
import s from "./booking.module.css";

/** Light 52px medallion with the editorial illustration of a real service (name/category from PostgreSQL). */
export function ServiceIcon({ name, category }: { name: string; category: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const key = iconKeyFor(name, category);
  // Static, project-authored SVG markup; clip-path ids are made unique per instance.
  const markup = ICONS[key].replaceAll("cam-", `cam${uid}-`);
  return <span className={s.iconFrame}><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" data-icon={key} dangerouslySetInnerHTML={{ __html: markup }} /></span>;
}

export const ClockIcon = () => <svg className={s.clock} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" aria-hidden="true"><circle cx="6" cy="6" r="4.9" /><path d="M6 3.4V6l1.8 1.1" /></svg>;
export const GoIcon = () => <span className={s.go} aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 2.5 8 6l-3.5 3.5" /></svg></span>;
export const DuoIcon = () => <span className={`${s.portrait} ${s.duo}`}><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="10" r="4" /><path d="M3 26v-3a9 9 0 0 1 18 0v3M21 6a4 4 0 0 1 0 8m4 3a8 8 0 0 1 4 9" /></svg></span>;
export const CheckMark = () => <div className={s.successSymbol} aria-hidden="true"><svg className={s.check} viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" pathLength={1} /><path d="M20.5 33l7.6 7.6L44 24.6" pathLength={1} /></svg></div>;

/** Colour portrait or a monogram when the barber has no photo yet. */
export function BarberPortrait({ name, photo, size = 56 }: { name: string; photo: string | null; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- fixed square, reserved dimensions.
  return photo ? <img className={s.portrait} src={photo} alt={name} width={size} height={size} style={{ width: size, height: size }} />
    : <span className={`${s.portrait} ${s.duo}`} role="img" aria-label={name} style={{ width: size, height: size }}>{name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}</span>;
}
