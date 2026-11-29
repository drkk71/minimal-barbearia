"use client";

import { AuthPanel } from "./AuthPanel";

/** /entrar: real credentials login / sign-up, then the safe callback (staff without an explicit target go to /painel). */
export function LoginCard({ googleEnabled, callbackUrl, explicit }: { googleEnabled: boolean; callbackUrl: string; explicit: boolean }) {
  return <AuthPanel googleEnabled={googleEnabled} callbackUrl={callbackUrl} labels={{ login: "Entrar", register: "Criar minha conta" }}
    onAuthenticated={(user) => { window.location.assign(!explicit && user.role !== "CLIENT" ? "/painel" : callbackUrl); }} />;
}
