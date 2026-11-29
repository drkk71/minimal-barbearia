import { describe, expect, it } from "vitest";
import { postLoginTarget } from "../src/components/booking/client-api";

describe("Destino depois do login (Minha Conta → Painel para a equipe)", () => {
  it("leva ADMIN e BARBER ao painel quando o destino é vazio, / ou /minha-conta", () => {
    for (const role of ["ADMIN", "BARBER"] as const) {
      for (const target of ["", "/", "/minha-conta", undefined]) expect(postLoginTarget(role, target)).toBe("/painel");
    }
  });
  it("respeita destinos explícitos da equipe, incluindo a visão de cliente", () => {
    expect(postLoginTarget("ADMIN", "/agendar")).toBe("/agendar");
    expect(postLoginTarget("BARBER", "/minha-conta?view=client")).toBe("/minha-conta?view=client");
    expect(postLoginTarget("ADMIN", "/painel")).toBe("/painel");
  });
  it("mantém o cliente na própria conta", () => {
    expect(postLoginTarget("CLIENT", "/minha-conta")).toBe("/minha-conta");
    expect(postLoginTarget("CLIENT", "")).toBe("/minha-conta");
    expect(postLoginTarget("CLIENT", "/agendar?resume=1")).toBe("/agendar?resume=1");
  });
});
