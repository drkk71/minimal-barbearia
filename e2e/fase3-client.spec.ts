import "dotenv/config";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { readFile } from "node:fs/promises";

const db = new PrismaClient();
test.afterAll(async () => { await db.$disconnect(); });

async function quality(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect.poll(() => page.evaluate(() => Array.from(document.images).filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute("src")))).toEqual([]);
  expect(await page.locator("main *").evaluateAll((elements) => elements.filter((el) => getComputedStyle(el).opacity === "0" && getComputedStyle(el).display !== "none").map((el) => el.tagName))).toEqual([]);
}

function relativeLuminance(rgb: string): number {
  const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) throw new Error(`Unexpected RGB color: ${rgb}`);
  const [r, g, b] = [Number(match[1]), Number(match[2]), Number(match[3])].map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

async function expectSelectedSlotContrast(slot: Locator) {
  await expect(slot).toHaveAttribute("aria-pressed", "true");
  await slot.hover();
  await expect(slot).toHaveCSS("background-color", "rgb(200, 169, 126)");
  await expect(slot).toHaveCSS("color", "rgb(10, 10, 10)");
  const styles = await slot.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { color: cs.color, backgroundColor: cs.backgroundColor };
  });
  expect(contrastRatio(styles.color, styles.backgroundColor)).toBeGreaterThanOrEqual(4.5);
}

async function expectCenteredDialog(page: Page, dialog: Locator) {
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  const { innerWidth, innerHeight } = await page.evaluate(() => ({ innerWidth: window.innerWidth, innerHeight: window.innerHeight }));
  expect(Math.abs(box!.x - (innerWidth - (box!.x + box!.width)))).toBeLessThanOrEqual(1);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(innerWidth);
  expect(box!.y + box!.height).toBeLessThanOrEqual(innerHeight);
  const title = dialog.getByRole("heading", { level: 2 });
  await expect(title).toHaveCSS("font-weight", "700");
  await expect(title).toHaveCSS("font-family", /Syne/i);
}

test("escolhe serviços sem barreira de login", async ({ page }) => {
  await page.goto("/agendar?barber=thiago");
  await expect(page.getByRole("heading", { name: "Escolha seus serviços" })).toBeVisible();
  await page.getByRole("button", { name: "Selecionar Corte", exact: true }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page.getByRole("button", { name: /Thiago/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page.getByLabel("Data do atendimento")).toBeVisible();
  await page.getByLabel("Data do atendimento").fill("2099-06-07");
  await expect(page.getByText(/Sem horários disponíveis nesta data/)).toBeVisible();
  await quality(page);
});

test("preço acompanha a visita de segunda e quinta, inclusive após recarregar", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/agendar?barber=thiago");
  const corte = page.getByRole("button", { name: "Selecionar Corte", exact: true });
  await expect(corte).toContainText("Seg a Qua · -R$ 5");
  await expect(corte).toContainText("R$ 35,00");
  await expect(corte).toContainText("R$ 30,00");
  await expect(page.getByText("Seg a Qua · -R$ 5", { exact: true })).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Selecionar Pezinho", exact: true })).not.toContainText("Seg a Qua");
  await quality(page);
  await page.screenshot({ path: testInfo.outputPath("promocao-catalogo.png"), fullPage: true });
  await corte.click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  const prices = page.getByRole("region", { name: "Valores para a data escolhida" });
  for (const [date, discounted] of [["2099-09-07", true], ["2099-09-10", false]] as const) {
    await page.getByLabel("Data do atendimento").fill(date);
    await expect(prices).toContainText(discounted ? "R$ 30,00" : "R$ 35,00");
    await expect(prices.locator("del")).toHaveCount(discounted ? 1 : 0);
    if (discounted) await expect(prices).toContainText("Economize R$ 5,00");
    await page.getByRole("button", { name: "08:00", exact: true }).click();
    await quality(page);
    await page.screenshot({ path: testInfo.outputPath(`promocao-${discounted ? "segunda" : "quinta"}.png`), fullPage: true });
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await expect(prices).toContainText(discounted ? "R$ 30,00" : "R$ 35,00");
    await page.reload();
    await expect(prices).toContainText(discounted ? "R$ 30,00" : "R$ 35,00");
    await expect(prices.locator("del")).toHaveCount(discounted ? 1 : 0);
    await page.getByRole("button", { name: "Voltar", exact: true }).click();
  }
  expect(errors).toEqual([]);
});

test("painel permite editar os dias da promoção recorrente", async ({ page }, testInfo) => {
  const offer = await db.promotion.findFirstOrThrow({ where: { title: "Seg a Qua · Corte" } });
  try {
    const csrf = await (await page.request.get("/api/auth/csrf")).json();
    await page.request.post("/api/auth/callback/credentials", { form: { csrfToken: csrf.csrfToken, email: "thiago@minimal.test", password: "Minimal@2026" }, headers: { "X-Auth-Return-Redirect": "1" } });
    await page.goto("/painel");
    await page.getByRole("button", { name: "Promoções", exact: true }).click();
    const detail = page.locator("details").filter({ has: page.locator("summary strong", { hasText: /^Seg a Qua · Corte$/ }) });
    await detail.locator("summary").click();
    for (const day of ["Segunda", "Terça", "Quarta"]) await expect(detail.getByRole("checkbox", { name: day, exact: true })).toBeChecked();
    for (const day of ["Domingo", "Quinta", "Sexta", "Sábado"]) await expect(detail.getByRole("checkbox", { name: day, exact: true })).not.toBeChecked();
    await quality(page);
    await page.screenshot({ path: testInfo.outputPath("promocao-painel-dias.png"), fullPage: true });
    await detail.getByRole("checkbox", { name: "Quarta", exact: true }).uncheck();
    await detail.getByRole("checkbox", { name: "Quinta", exact: true }).check();
    await detail.getByRole("button", { name: "Salvar alterações", exact: true }).click();
    await expect.poll(async () => (await db.promotion.findUniqueOrThrow({ where: { id: offer.id } })).daysOfWeek).toEqual([1, 2, 4]);
    await page.reload();
    await page.getByRole("button", { name: "Promoções", exact: true }).click();
    await detail.locator("summary").click();
    await expect(detail.getByRole("checkbox", { name: "Quinta", exact: true })).toBeChecked();
    await expect(detail.getByRole("checkbox", { name: "Quarta", exact: true })).not.toBeChecked();
  } finally {
    const { id, ...original } = offer;
    await db.promotion.update({ where: { id }, data: original });
  }
});

test("cliente cria conta, usa pacote, confirma, baixa calendário, remarca e cancela", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const email = `fase3-${testInfo.project.name}-${Date.now()}@minimal.test`;
  const day = testInfo.project.name === "desktop" ? "2099-06-01" : "2099-06-02";
  const corte = await db.service.findUniqueOrThrow({ where: { name: "Corte" } });
  const thiago = await db.barberProfile.findUniqueOrThrow({ where: { slug: "thiago" } });
  let clientId: string | undefined;
  try {
    await page.goto("/agendar?barber=thiago");
    await page.getByRole("button", { name: "Selecionar Corte", exact: true }).click();
    await page.getByRole("button", { name: "Selecionar Pezinho", exact: true }).click();
    await expect(page.getByText("2 serviços · 45 min")).toBeVisible();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await expect(page.getByRole("button", { name: /Thiago/ })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Qualquer disponível", exact: false }).click();
    await page.getByRole("button", { name: /Thiago/ }).click();
    await quality(page);
    await page.screenshot({ path: testInfo.outputPath("profissionais.png"), fullPage: true });
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByLabel("Data do atendimento").fill(day);
    const chosenSlot = page.getByRole("button", { name: "08:00", exact: true });
    await chosenSlot.click();
    await expectSelectedSlotContrast(chosenSlot);
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Confira e confirme" })).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem("minimal.booking.v1")!));
    expect(saved.serviceIds).toHaveLength(2);
    expect(saved.startAt).toBe(`${day}T11:00:00.000Z`);
    await page.reload(); // OAuth/full-page navigation exercises the same persisted draft.
    await expect(page.getByRole("heading", { name: "Confira e confirme" })).toBeVisible();
    await expect(page.getByText("Corte + Pezinho", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Cliente Fase Três");
    await page.getByLabel("Telefone", { exact: true }).fill("35999990000");
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill("Fase3@2026Seguro");
    await page.getByRole("button", { name: "Criar conta e continuar" }).click();
    await expect(page.getByRole("button", { name: "Confirmar Agendamento", exact: true })).toBeVisible();
    const user = await db.user.findUniqueOrThrow({ where: { email } }); clientId = user.id;
    expect(user.role).toBe("CLIENT"); expect(user.passwordHash).not.toContain("Fase3@");
    const pkg = await db.package.findUniqueOrThrow({ where: { name: "Pacote 4 Cortes" } });
    const clientPackage = await db.clientPackage.create({ data: { clientId, packageId: pkg.id, remainingCredits: 4, totalCredits: 4, expiresAt: new Date("2099-06-30T23:59:59Z"), activatedByAdminId: thiago.userId } });
    const invalidPackage = await db.clientPackage.create({ data: { clientId, packageId: pkg.id, remainingCredits: 4, totalCredits: 4, expiresAt: new Date("2099-05-31T23:59:59Z"), activatedByAdminId: thiago.userId } });
    await page.reload();
    await expect(page.getByLabel("Pagamento", { exact: true }).locator("option")).toHaveCount(2);
    await page.getByLabel("Pagamento", { exact: true }).selectOption(clientPackage.id);
    await expect(page.getByText("R$ 15,00 + 1 crédito", { exact: true })).toBeVisible();
    expect(await page.getByLabel("Pagamento", { exact: true }).locator(`option[value="${invalidPackage.id}"]`).count()).toBe(0);
    await page.getByRole("button", { name: "Confirmar Agendamento", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Agendamento confirmado" })).toBeVisible();
    const appointment = await db.appointment.findFirstOrThrow({ where: { clientId } });
    expect(appointment.totalPriceCents).toBe(1500);
    expect((await db.clientPackage.findUniqueOrThrow({ where: { id: clientPackage.id } })).remainingCredits).toBe(3);
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Adicionar à Agenda (.ics)" }).click();
    const download = await downloadPromise;
    const ics = await readFile((await download.path())!, "utf8");
    expect(ics).toContain("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n");
    expect(ics).toContain(`DTSTART:${day.replaceAll("-", "")}T110000Z`);
    expect(ics).toContain(`DTEND:${day.replaceAll("-", "")}T114500Z`);
    expect(ics).toContain("America/Sao_Paulo");
    expect(ics).toContain("END:VCALENDAR\r\n");
    for (const line of ics.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    const conflict = await page.request.post("/api/appointments", { data: { barberId: thiago.id, serviceIds: [corte.id], startAt: appointment.startAt.toISOString() } });
    expect(conflict.status()).toBe(409); expect((await conflict.json()).error.code).toBe("SLOT_UNAVAILABLE");
    await quality(page);
    await expect(page.getByRole("link", { name: "Ver minha conta" })).toHaveCSS("font-size", "14px");
    await expect(page.getByRole("link", { name: "Ver minha conta" })).toHaveCSS("font-weight", "600");
    await expect(page.getByRole("button", { name: "Fazer novo agendamento" })).toHaveCSS("font-size", "14px");
    await expect(page.getByRole("button", { name: "Fazer novo agendamento" })).toHaveCSS("font-weight", "600");
    await page.screenshot({ path: testInfo.outputPath("sucesso.png"), fullPage: true });
    await page.getByRole("link", { name: "Ver minha conta" }).click();
    await expect(page.getByRole("heading", { name: "Próximos Agendamentos" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Agendar meu horário" })).toHaveCSS("color", "rgb(10, 10, 10)");
    await page.getByRole("button", { name: "Meus Pacotes", exact: true }).click();
    await expect(page.getByText("3 de 4 créditos disponíveis")).toBeVisible();
    await page.getByRole("button", { name: "Próximos", exact: true }).click();
    await page.getByRole("button", { name: "Remarcar", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expectCenteredDialog(page, dialog);
    await page.screenshot({ path: testInfo.outputPath("remarcar-dialog.png") });
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole("button", { name: "Remarcar", exact: true })).toBeFocused();
    await page.getByRole("button", { name: "Remarcar", exact: true }).click();
    expect(errors).toEqual([]);
    // The real package guard must reject a target after its validity, with an inline recovery message.
    await dialog.getByLabel("Data do atendimento").fill("2099-07-01");
    await dialog.getByRole("button", { name: "10:00", exact: true }).click();
    await dialog.getByRole("button", { name: "Confirmar remarcação" }).click();
    await expect(dialog.getByText(/O pacote não é válido para a nova data/)).toBeVisible();
    // Browsers report expected HTTP errors in the console; record this separately from unexpected errors.
    expect(errors).toEqual([expect.stringContaining("422")]);
    errors.length = 0;
    await dialog.getByLabel("Data do atendimento").fill(day);
    const rescheduleSlot = dialog.getByRole("button", { name: "10:00", exact: true });
    await rescheduleSlot.click();
    await expectSelectedSlotContrast(rescheduleSlot);
    await dialog.getByRole("button", { name: "Confirmar remarcação" }).click();
    await expect(page.getByText("Agendamento remarcado. Confira o novo horário abaixo.")).toBeVisible();
    expect((await db.appointment.findUniqueOrThrow({ where: { id: appointment.id } })).startAt.toISOString()).toBe(`${day}T13:00:00.000Z`);
    await page.getByRole("button", { name: "Cancelar", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmar cancelamento" }).click();
    await expect(page.getByText("Agendamento cancelado. O crédito foi devolvido ao seu pacote.")).toBeVisible();
    await page.getByRole("button", { name: "Histórico", exact: true }).click();
    await expect(page.getByText("Cancelado", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Meus Pacotes", exact: true }).click();
    await expect(page.getByText("4 de 4 créditos disponíveis")).toHaveCount(2);
    await quality(page);
    await page.screenshot({ path: testInfo.outputPath("conta.png"), fullPage: true });
    expect(errors).toEqual([]);
  } finally {
    clientId ??= (await db.user.findUnique({ where: { email } }))?.id;
    if (clientId) {
      await db.packageUsageLog.deleteMany({ where: { clientPackage: { clientId } } });
      await db.appointment.deleteMany({ where: { clientId } });
      await db.clientPackage.deleteMany({ where: { clientId } });
      await db.user.delete({ where: { id: clientId } });
    }
  }
});

test("conflito na confirmação recarrega os horários sem perder serviços", async ({ page }, testInfo) => {
  const day = testInfo.project.name === "desktop" ? "2099-08-03" : "2099-08-04";
  const client = await db.user.findUniqueOrThrow({ where: { email: "cliente@minimal.test" } });
  const barber = await db.barberProfile.findUniqueOrThrow({ where: { slug: "gustavo" } });
  let conflictId: string | undefined;
  try {
    const csrf = await (await page.request.get("/api/auth/csrf")).json();
    await page.request.post("/api/auth/callback/credentials", { form: { csrfToken: csrf.csrfToken, email: client.email, password: "Minimal@2026" }, headers: { "X-Auth-Return-Redirect": "1" } });
    await page.goto("/agendar?barber=gustavo");
    await page.getByRole("button", { name: "Selecionar Corte", exact: true }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByLabel("Data do atendimento").fill(day);
    const chosenSlot = page.getByRole("button", { name: "08:00", exact: true });
    await chosenSlot.click();
    await expectSelectedSlotContrast(chosenSlot);
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    const service = await db.service.findUniqueOrThrow({ where: { name: "Corte" } });
    const competing = await page.request.post("/api/appointments", { data: { barberId: barber.id, serviceIds: [service.id], startAt: `${day}T11:00:00Z` } });
    expect(competing.status()).toBe(201); conflictId = (await competing.json()).appointment.id;
    await page.getByRole("button", { name: "Confirmar Agendamento", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Encontre seu horário" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("Atualizamos a grade");
    await expect(page.getByRole("button", { name: "08:30", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "08:00", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Continuar", exact: true })).toBeDisabled();
    await expect(page.getByText("1 serviço · 30 min")).toBeVisible();
    await quality(page);
  } finally {
    if (conflictId) await db.appointment.delete({ where: { id: conflictId } });
  }
});

test("cadastro valida os dados e rejeita tentativa de elevar permissão", async ({ request }) => {
  const invalid = await request.post("/api/auth/register", { data: { name: "A", phone: "abc", email: "inválido", password: "123" } });
  expect(invalid.status()).toBe(400);
  expect((await invalid.json()).error.issues.map((i: { path: string }) => i.path)).toEqual(expect.arrayContaining(["name", "phone", "email", "password"]));
  const escalated = await request.post("/api/auth/register", { data: { name: "Teste", phone: "35999990000", email: "nao-criar@minimal.test", password: "Fase3@Seguro", role: "ADMIN" } });
  expect(escalated.status()).toBe(400);
  expect(await db.user.findUnique({ where: { email: "nao-criar@minimal.test" } })).toBeNull();
});

test("login dedicado retorna à conta, Google indisponível é claro e a UI respeita reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/minha-conta");
  await expect(page).toHaveURL(/\/entrar\?callbackUrl=/);
  await expect(page.getByRole("heading", { name: "Seu cuidado, no seu tempo." })).toBeVisible();
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) await expect(page.getByRole("button", { name: "Continuar com Google" })).toBeDisabled();
  await page.getByLabel("E-mail", { exact: true }).fill("cliente@minimal.test");
  await page.getByLabel("Senha", { exact: true }).fill("Minimal@2026");
  await page.getByRole("button", { name: "Entrar e continuar" }).click();
  await expect(page).toHaveURL(/\/minha-conta$/);
  await expect(page.getByRole("heading", { name: "Próximos Agendamentos" })).toBeVisible();
  await quality(page);
});

test("conteúdo e orientação acessíveis sem JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/agendar`);
    await expect(page.getByRole("heading", { name: "Escolha seus serviços" })).toBeVisible();
    await expect(page.getByText(/Ative o JavaScript para consultar horários/)).toBeVisible();
    await quality(page);
  } finally { await context.close(); }
});
