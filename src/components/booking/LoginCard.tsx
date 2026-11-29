"use client";

import { AuthPanel } from "./AuthPanel";
import { postLoginTarget } from "./client-api";

/** /entrar: real credentials login / sign-up, then the safe callback (staff without a specific target — empty, "/" or "/minha-conta" — go to /painel). */
export function LoginCard({ googleEnabled, callbackUrl, explicit }: { googleEnabled: boolean; callbackUrl: string; explicit: boolean }) {
  return <AuthPanel googleEnabled={googleEnabled} callbackUrl={callbackUrl} labels={{ login: "Entrar", register: "Criar minha conta" }}
    onAuthenticated={(user) => { window.location.assign(postLoginTarget(user.role, explicit ? callbackUrl : "")); }} />;
}
