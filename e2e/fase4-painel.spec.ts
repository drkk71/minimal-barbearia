import "dotenv/config";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
test.afterAll(async () => db.$disconnect());
const cleanupNames: string[] = [];
test.afterEach(async () => {
  // Independent hook budget also cleans fixtures when a browser action times out.
  const cleanup = new PrismaClient();
  try {
    for (const name of cleanupNames.splice(0)) {
      await cleanup.packageUsageLog.deleteMany({where:{OR:[{clientPackage:{client:{name}}},{appointment:{guestName:name}}]}});
      await cleanup.appointment.deleteMany({where:{OR:[{guestName:name},{client:{name}}]}});
      await cleanup.clientPackage.deleteMany({where:{client:{name}}});
      await cleanup.package.deleteMany({where:{name}});
      await cleanup.promotion.deleteMany({where:{title:name}});
      await cleanup.service.deleteMany({where:{name}});
      await cleanup.extraAvailability.deleteMany({where:{reason:name}});
      await cleanup.timeBlock.deleteMany({where:{reason:name}});
      await cleanup.barberProfile.deleteMany({where:{slug:name}});
      await cleanup.user.deleteMany({where:{name}});
    }
  } finally {await cleanup.$disconnect();}
});

async function login(page: Page, user: string, password = "Minimal@2026") {
  await page.goto("/entrar?callbackUrl=/painel");
  await page.getByLabel("E-mail",{ exact:true }).fill(`${user}@minimal.test`);
  await page.getByLabel("Senha",{ exact:true }).fill(password);
  await page.getByRole("button",{ name:"Entrar e continuar" }).click();
  await expect(page).toHaveURL(/\/painel$/);
}
async function quality(page: Page, info: TestInfo, name: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(await page.locator("header a").first().evaluate(e => getComputedStyle(e).flexDirection)).toBe("column");
  expect(await page.locator("main *").evaluateAll(elements => elements.filter(e => getComputedStyle(e).opacity === "0" && getComputedStyle(e).display !== "none").map(e => e.tagName))).toEqual([]);
  const buttons = page.locator("main").getByRole("button");
  for (const button of await buttons.all()) {
    if (!await button.isVisible()) continue;
    const box = await button.boundingBox(); expect(box!.height).toBeGreaterThanOrEqual(44); expect(box!.width).toBeGreaterThanOrEqual(44);
  }
  const selected = page.locator('button[aria-pressed="true"]');
  if (await selected.count()) {
    await selected.hover();
    expect(await selected.evaluate(e => { const c=getComputedStyle(e); const luminance=(s:string) => { const a=s.match(/[\d.]+/g)!.slice(0,3).map(Number).map(v => v/255).map(v => v<=.04045?v/12.92:((v+.055)/1.055)**2.4); return a[0]*.2126+a[1]*.7152+a[2]*.0722; }; const f=luminance(c.color),b=luminance(c.backgroundColor); return (Math.max(f,b)+.05)/(Math.min(f,b)+.05); })).toBeGreaterThanOrEqual(4.5);
  }
  await page.screenshot({path:info.outputPath(`${name}.png`),fullPage:true});
}
async function bookingSlots(page: Page, barber: string, day: string) {
  await page.goto(`/agendar?barber=${barber}`);
  await page.getByRole("button",{name:"Selecionar Corte",exact:true}).click();
  await page.getByRole("button",{name:"Continuar",exact:true}).click();
  await page.getByRole("button",{name:"Continuar",exact:true}).click();
  await page.getByLabel("Data do atendimento").fill(day);
}

test("painel exige autenticação", async ({ page }) => {
  await page.goto("/painel");
  await expect(page).toHaveURL(/\/entrar\?callbackUrl=(?:%2F|\/)painel/);
});

test("cliente recebe acesso restrito sem dados da equipe", async ({ page }) => {
  await login(page,"cliente");
  await expect(page.getByRole("heading",{name:"Acesso restrito à equipe"})).toBeVisible();
  await expect(page.getByRole("link",{name:"Agendar meu horário"})).toHaveAttribute("href","/agendar");
  await expect(page.getByRole("button",{name:"Minha Agenda"})).toHaveCount(0);
  expect((await page.request.get("/api/admin/summary?date=2099-01-01")).status()).toBe(403);
});

test("Gustavo opera somente sua agenda, status, encaixe, extras e travas", async ({ page },info) => {
  test.setTimeout(120000);
  const suffix=`f4-${info.project.name}-${Date.now()}`;
  cleanupNames.push(suffix);
  const day=info.project.name==="desktop"?"2099-10-04":"2099-10-11"; // Sundays: off unless explicitly opened.
  const barber=await db.barberProfile.findUniqueOrThrow({where:{slug:"gustavo"}});
  const other=await db.barberProfile.findUniqueOrThrow({where:{slug:"thiago"}});
  const errors:string[]=[]; page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error") errors.push(m.text());});
  try {
    await login(page,"gustavo");
    await expect(page.getByRole("button",{name:"Minha Agenda",exact:true})).toBeVisible();
    for (const tab of ["Agenda Unificada","Serviços","Promoções","Pacotes & Créditos","Equipe & Config","Resumo Operacional"]) await expect(page.getByRole("button",{name:tab,exact:true})).toHaveCount(0);
    await page.getByRole("button",{name:"Meus Horários",exact:true}).click();
    await expect(page.getByRole("heading",{name:"Escala semanal"})).toBeVisible();
    await page.getByLabel("Data do extra",{exact:true}).fill(day);
    await page.getByLabel("Início do extra",{exact:true}).fill("08:00");
    await page.getByLabel("Fim do extra",{exact:true}).fill("12:00");
    await page.getByLabel("Motivo do extra",{exact:true}).fill(suffix);
    await page.getByRole("button",{name:"Adicionar Horário Extra",exact:true}).click();
    await expect(page.getByText(suffix,{exact:true})).toBeVisible();
    await quality(page,info,"gustavo-horarios");
    await bookingSlots(page,"gustavo",day);
    await expect(page.getByRole("button",{name:"08:00",exact:true})).toBeVisible();
    await page.goto("/painel"); await page.getByRole("button",{name:"Meus Horários",exact:true}).click();
    await page.getByLabel("Data do bloqueio",{exact:true}).fill(day);
    await page.getByLabel("Início do bloqueio",{exact:true}).fill("08:00");
    await page.getByLabel("Fim do bloqueio",{exact:true}).fill("09:00");
    await page.getByLabel("Motivo do bloqueio",{exact:true}).fill(suffix);
    await page.getByRole("button",{name:"Bloquear horário",exact:true}).click();
    await expect(page.getByText(suffix,{exact:true})).toHaveCount(2);
    await page.evaluate(()=>sessionStorage.clear()); await bookingSlots(page,"gustavo",day);
    await expect(page.getByRole("button",{name:"09:00",exact:true})).toBeVisible();
    await expect(page.getByRole("button",{name:"08:00",exact:true})).toHaveCount(0);
    await page.goto("/painel");
    await page.getByLabel("Data da agenda").fill(day);
    await page.getByRole("button",{name:"+ Encaixe Manual",exact:true}).click();
    const dialog=page.getByRole("dialog"); await expect(dialog).toBeVisible();
    const box=await dialog.boundingBox(); const viewport=page.viewportSize()!;
    expect(Math.abs(box!.x-(viewport.width-box!.x-box!.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(box!.y-(viewport.height-box!.y-box!.height))).toBeLessThanOrEqual(1);
    await dialog.getByRole("checkbox",{name:/^Corte ·/}).check();
    await dialog.getByLabel("Nome do cliente",{exact:true}).fill(suffix);
    await dialog.getByLabel("Telefone",{exact:true}).fill("35999990000");
    await dialog.getByLabel("Hora do encaixe").fill("09:00");
    await dialog.getByRole("button",{name:"Registrar encaixe",exact:true}).click();
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole("heading",{name:suffix,exact:true})).toBeVisible();
    await expect(page.getByText("Próximo cliente / cadeira reservada")).toBeVisible();
    await quality(page,info,"gustavo-agenda");
    await page.getByRole("button",{name:"Iniciar atendimento",exact:true}).click();
    await expect(page.getByText("Em Atendimento",{exact:true})).toBeVisible();
    await page.getByRole("button",{name:"Concluir",exact:true}).click();
    await expect(page.getByText("Concluído",{exact:true})).toBeVisible();
    expect((await db.appointment.findFirstOrThrow({where:{guestName:suffix}})).status).toBe("COMPLETED");
    await page.getByRole("button",{name:"Meus Horários",exact:true}).click();
    await page.getByRole("button",{name:"Remover bloqueio",exact:true}).click();
    await expect(page.getByRole("button",{name:"Remover bloqueio",exact:true})).toHaveCount(0);
    await page.getByRole("button",{name:"Remover extra",exact:true}).click();
    await expect(page.getByRole("button",{name:"Remover extra",exact:true})).toHaveCount(0);
    expect(errors).toEqual([]);
    for(const route of ["services","promotions","packages","client-packages","clients","team","settings","summary?date=2099-01-01"]) expect((await page.request.get(`/api/admin/${route}`)).status()).toBe(403);
    expect((await page.request.get(`/api/barbers/${other.id}/working-hours`)).status()).toBe(403);
    expect((await page.request.get(`/api/appointments?barberId=${other.id}`)).status()).toBe(403);
    expect((await page.request.post("/api/admin/services",{data:{}})).status()).toBe(403);
  } finally {
    await db.appointment.deleteMany({where:{guestName:suffix}});
    await db.extraAvailability.deleteMany({where:{barberId:barber.id,reason:suffix}});
    await db.timeBlock.deleteMany({where:{barberId:barber.id,reason:suffix}});
  }
});

test("promoção geral cobre os serviços ativos e pode ser desativada", async ({page},info) => {
  const suffix=`f4-promo-${info.project.name}-${Date.now()}`;
  cleanupNames.push(suffix);
  await login(page,"thiago");
  await page.getByRole("button",{name:"Promoções",exact:true}).click();
  await page.getByText("Criar promoção",{exact:true}).click();
  const form=page.getByRole("form",{name:"Criar promotions",exact:true});
  await form.getByLabel("Título da promoção").fill(suffix);
  await form.getByLabel("Serviço",{exact:true}).selectOption("all");
  await form.getByLabel("Valor promocional (R$) ou desconto (%)").fill("10");
  await form.getByLabel("Começa em (São Paulo)").fill("2026-01-01T00:00");
  await form.getByLabel("Termina em (São Paulo)").fill("2099-12-31T23:59");
  await form.getByRole("button",{name:"Criar registro",exact:true}).click();
  const count=await db.service.count({where:{isActive:true}});
  await expect(page.locator("summary strong",{hasText:suffix})).toHaveCount(count);
  expect(await db.promotion.count({where:{title:suffix,isActive:true}})).toBe(count);
  const detail=page.locator("details").filter({has:page.locator("summary strong",{hasText:suffix})}).first();
  await detail.locator("summary").click();
  await detail.getByRole("checkbox",{name:"Ativo",exact:true}).uncheck();
  await detail.getByRole("button",{name:"Salvar alterações",exact:true}).click();
  await expect(detail.locator("summary")).toContainText("Inativo");
  expect(await db.promotion.count({where:{title:suffix,isActive:false}})).toBe(1);
});

test("Thiago administra catálogo, promoção, pacote, créditos e resumo", async ({ page },info) => {
  test.setTimeout(120000);
  const suffix=`f4-admin-${info.project.name}-${Date.now()}`;
  cleanupNames.push(suffix);
  const client=await db.user.create({data:{name:suffix,email:`${suffix}@minimal.test`,role:"CLIENT"}});
  const errors:string[]=[]; page.on("pageerror",e=>errors.push(e.message)); page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  try {
    await login(page,"thiago");
    await page.getByRole("button",{name:"Agenda Unificada",exact:true}).click();
    await expect(page.getByLabel("Filtrar barbeiro").locator("option")).toHaveCount(3);
    await quality(page,info,"thiago-agenda");
    await page.getByRole("button",{name:"Serviços",exact:true}).click();
    await page.getByText("Criar serviço",{exact:true}).click();
    const create=page.getByRole("form",{name:"Criar services",exact:true});
    await create.getByLabel("Nome do serviço").fill(suffix);
    await create.getByLabel("Preço (R$)").fill("40");
    await create.getByRole("button",{name:"Criar registro"}).click();
    const serviceDetails=page.locator("details").filter({has:page.locator("summary strong",{hasText:suffix})});
    await serviceDetails.locator("summary").click();
    await serviceDetails.getByLabel("Preço (R$)").fill("45");
    await serviceDetails.getByRole("button",{name:"Salvar alterações"}).click();
    await expect(serviceDetails.locator("summary")).toContainText("R$ 45,00");
    const service=await db.service.findUniqueOrThrow({where:{name:suffix}});
    expect(service.priceCents).toBe(4500);
    await page.getByRole("button",{name:"Promoções",exact:true}).click();
    await page.getByText("Criar promoção",{exact:true}).click();
    const promotion=page.getByRole("form",{name:"Criar promotions",exact:true});
    await promotion.getByLabel("Título da promoção").fill(suffix);
    await promotion.getByLabel("Serviço",{exact:true}).selectOption(service.id);
    await promotion.getByLabel("Tipo de desconto").selectOption("FIXED_PRICE");
    await promotion.getByLabel("Valor promocional (R$) ou desconto (%)").fill("30");
    await promotion.getByLabel("Começa em (São Paulo)").fill("2026-01-01T00:00");
    await promotion.getByLabel("Termina em (São Paulo)").fill("2099-12-31T23:59");
    await promotion.getByRole("button",{name:"Criar registro"}).click();
    await expect(page.locator("summary strong",{hasText:suffix})).toBeVisible();
    await page.goto("/agendar");
    const selection=page.getByRole("button",{name:`Selecionar ${suffix}`,exact:true});
    await expect(selection).toContainText("R$ 30,00"); await expect(selection).toContainText("R$ 45,00");
    await expect(selection).toContainText(suffix);
    await page.goto("/painel"); await page.getByRole("button",{name:"Pacotes & Créditos",exact:true}).click();
    await page.getByText("Criar pacote",{exact:true}).click();
    const pack=page.getByRole("form",{name:"Criar packages",exact:true});
    await pack.getByLabel("Nome do pacote").fill(suffix);
    await pack.getByLabel("Serviço",{exact:true}).selectOption(service.id);
    await pack.getByRole("button",{name:"Criar registro"}).click();
    await expect(page.locator("summary strong",{hasText:suffix})).toBeVisible();
    const pkg=await db.package.findUniqueOrThrow({where:{name:suffix}});
    await page.getByLabel("Buscar cliente por nome ou e-mail").fill(client.email!);
    await page.getByRole("button",{name:"Buscar cliente",exact:true}).click();
    await page.getByLabel("Pacote presencial",{exact:true}).selectOption(pkg.id);
    await page.getByRole("button",{name:"Ativar pacote presencial",exact:true}).click();
    await expect(page.getByText(/4 de 4 créditos · validade/)).toBeVisible();
    const adjust=page.getByRole("form",{name:`Ajustar créditos de ${suffix}`,exact:true});
    await adjust.getByLabel("Motivo do ajuste").fill("Abate presencial de teste");
    await adjust.getByRole("button",{name:"Registrar ajuste de créditos"}).click();
    await expect(page.getByText(/3 de 4 créditos · validade/)).toBeVisible();
    await page.getByText("Histórico de créditos (2)",{exact:true}).click();
    await expect(page.getByText(/Abate presencial de teste/)).toBeVisible();
    await quality(page,info,"thiago-creditos");
    await adjust.getByLabel("Ajuste de créditos (+ estorno / − abate)").fill("1");
    await adjust.getByLabel("Motivo do ajuste").fill("Estorno presencial de teste");
    await adjust.getByRole("button",{name:"Registrar ajuste de créditos"}).click();
    await expect(page.getByText(/4 de 4 créditos · validade/)).toBeVisible();
    const cp=await db.clientPackage.findFirstOrThrow({where:{clientId:client.id},include:{usageLogs:true}});
    expect(cp.remainingCredits).toBe(4); expect(cp.usageLogs.map(l=>l.delta).sort()).toEqual([-1,1,4]);
    await page.getByRole("button",{name:"Resumo Operacional",exact:true}).click();
    await expect(page.getByText("Presencial estimado",{exact:true})).toBeVisible();
    await expect(page.getByText("Pacotes ativos",{exact:true})).toBeVisible();
    await quality(page,info,"thiago-resumo"); expect(errors).toEqual([]);
    await page.emulateMedia({reducedMotion:"reduce"}); await quality(page,info,"thiago-reduced");
  } finally {
    await db.packageUsageLog.deleteMany({where:{clientPackage:{clientId:client.id}}});
    await db.clientPackage.deleteMany({where:{clientId:client.id}});
    await db.package.deleteMany({where:{name:suffix}});
    await db.promotion.deleteMany({where:{title:suffix}});
    await db.service.deleteMany({where:{name:suffix}});
    await db.user.delete({where:{id:client.id}});
  }
});

test("painel mantém orientação e conteúdo visíveis sem JavaScript", async ({ browser,baseURL }) => {
  const context=await browser.newContext();
  try {
    const api=context.request, csrf=await (await api.get(`${baseURL}/api/auth/csrf`)).json();
    await api.post(`${baseURL}/api/auth/callback/credentials`,{form:{csrfToken:csrf.csrfToken,email:"gustavo@minimal.test",password:"Minimal@2026"},headers:{"X-Auth-Return-Redirect":"1"}});
    const noJS=await browser.newContext({javaScriptEnabled:false,storageState:await context.storageState()});
    try {const page=await noJS.newPage(); await page.goto(`${baseURL}/painel`); await expect(page.getByRole("heading",{name:"Bom trabalho, Gustavo."})).toBeVisible(); await expect(page.getByText(/Ative o JavaScript para operar/)).toBeVisible();} finally {await noJS.close();}
  } finally {await context.close();}
});

test("admin cadastra equipe, edita escala com pausa nula e gerencia dia inteiro", async ({ page },info) => {
  test.setTimeout(90000);
  const suffix=`f4-equipe-${info.project.name}-${Date.now()}`;
  cleanupNames.push(suffix);
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  try {
    await login(page,"thiago");
    await page.getByRole("button",{name:"Equipe & Config",exact:true}).click();
    await page.getByText("Cadastrar barbeiro contratado",{exact:true}).click();
    const form=page.getByRole("form",{name:"Criar team",exact:true});
    await form.getByLabel("Nome completo").fill(suffix);
    await form.getByLabel("E-mail",{exact:true}).fill(`${suffix}@minimal.test`);
    await form.getByLabel("Senha inicial").fill("TesteEquipe@2026");
    await form.getByLabel("Nome exibido").fill(suffix);
    await form.getByLabel("Identificador (slug)").fill(suffix);
    await expect(form.getByLabel("Foto (URL opcional)")).toBeVisible();
    await form.getByRole("button",{name:"Cadastrar barbeiro",exact:true}).click();
    await expect(page.locator("summary strong",{hasText:suffix})).toBeVisible();
    const barber=await db.barberProfile.findUniqueOrThrow({where:{slug:suffix},include:{user:true}});
    expect(barber.user.role).toBe("BARBER");
    await page.getByRole("button",{name:"Horários & Escalas",exact:true}).click();
    await page.getByLabel("Barbeiro da escala").selectOption(barber.id);
    await page.getByLabel("Segunda Início",{exact:true}).fill("09:00");
    await page.getByRole("button",{name:"Salvar escala semanal",exact:true}).click();
    await expect(page.getByText("Escala salva. Horários atualizados no agendamento.",{exact:true})).toBeVisible();
    const wh=await db.workingHours.findUniqueOrThrow({where:{barberId_dayOfWeek:{barberId:barber.id,dayOfWeek:1}}});
    expect(wh.startTime).toBe("09:00"); expect(wh.breakStart).toBeNull(); expect(wh.breakEnd).toBeNull();
    await page.getByLabel("Data do bloqueio",{exact:true}).fill("2099-10-12");
    await page.getByRole("checkbox",{name:"Dia inteiro",exact:true}).check();
    await page.getByRole("button",{name:"Bloquear horário",exact:true}).click();
    await expect(page.getByRole("button",{name:"Remover bloqueio",exact:true})).toBeVisible();
    const block=await db.timeBlock.findFirstOrThrow({where:{barberId:barber.id}});
    expect(block.endAt.getTime()-block.startAt.getTime()).toBe(86400000);
    await quality(page,info,"admin-escala");
    await page.getByRole("button",{name:"Remover bloqueio",exact:true}).click();
    await expect(page.getByRole("button",{name:"Remover bloqueio",exact:true})).toHaveCount(0);
    // The newly hired professional is immediately bookable without a portrait upload.
    await page.evaluate(() => sessionStorage.clear());
    await page.goto("/agendar");
    await page.getByRole("button",{name:"Selecionar Corte",exact:true}).click();
    await page.getByRole("button",{name:"Continuar",exact:true}).click();
    const newBarber=page.getByRole("button").filter({has:page.getByText(suffix,{exact:true})});
    const portrait=newBarber.getByRole("img",{name:`Monograma de ${suffix}`});
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveText("FE");
    await expect(newBarber.locator("img")).toHaveCount(0);
    for (const image of await page.locator("img:visible").all()) {
      await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await quality(page,info,"novo-barbeiro-monograma");
    await newBarber.click();
    await page.getByRole("button",{name:"Continuar",exact:true}).click();
    await page.getByLabel("Data do atendimento").fill("2099-10-12");
    await expect(page.getByRole("button",{name:"09:00",exact:true})).toBeVisible();
    const catalog=await (await page.request.get("/api/services")).json();
    const service=catalog.services.find((s:{name:string}) => s.name === "Corte");
    const availability=await (await page.request.get(`/api/availability?date=2099-10-12&barber=${barber.id}&services=${service.serviceId}`)).json();
    expect(availability.slots.some((slot:{barberIds:string[]}) => slot.barberIds.includes(barber.id))).toBe(true);

    // Use a fresh session: the hire must authenticate with the credentials entered by Thiago.
    await page.context().clearCookies();
    await login(page,suffix,"TesteEquipe@2026");
    await expect(page.getByRole("navigation",{name:"Seções do painel"}).getByRole("button")).toHaveText(["Minha Agenda","Meus Horários"]);
    await expect(page.getByLabel("Filtrar barbeiro")).toHaveCount(0);
    await page.getByRole("button",{name:"Meus Horários",exact:true}).click();
    await expect(page.getByLabel("Barbeiro da escala")).toHaveCount(0);
    await page.getByLabel("Data do extra",{exact:true}).fill("2099-10-04");
    await page.getByLabel("Início do extra",{exact:true}).fill("10:00");
    await page.getByLabel("Fim do extra",{exact:true}).fill("12:00");
    await page.getByLabel("Motivo do extra",{exact:true}).fill(suffix);
    await page.getByRole("button",{name:"Adicionar Horário Extra",exact:true}).click();
    await expect(page.getByText(suffix,{exact:true})).toBeVisible();
    expect(await db.extraAvailability.count({where:{barberId:barber.id,reason:suffix}})).toBe(1);
    await quality(page,info,"novo-barbeiro-horarios");
    expect(errors).toEqual([]);
    for (const route of ["services","promotions","packages","client-packages","clients","team","settings","summary?date=2099-01-01"]) {
      expect((await page.request.get(`/api/admin/${route}`)).status()).toBe(403);
    }
    expect((await page.request.post("/api/admin/team",{data:{}})).status()).toBe(403);
    for (const slug of ["thiago","gustavo"]) {
      const other=await db.barberProfile.findUniqueOrThrow({where:{slug}});
      expect((await page.request.get(`/api/appointments?barberId=${other.id}`)).status()).toBe(403);
      expect((await page.request.get(`/api/barbers/${other.id}/working-hours`)).status()).toBe(403);
      expect((await page.request.put(`/api/barbers/${other.id}/working-hours`,{data:{days:[{dayOfWeek:1,startTime:"08:00",endTime:"20:00",isDayOff:false}]}})).status()).toBe(403);
      expect((await page.request.post(`/api/barbers/${other.id}/extra-availability`,{data:{date:"2099-10-04",startTime:"10:00",endTime:"12:00"}})).status()).toBe(403);
    }
    await page.context().clearCookies();
    await login(page,"thiago");
    await page.getByRole("button",{name:"Equipe & Config",exact:true}).click();
    const detail=page.locator("details").filter({has:page.locator("summary strong",{hasText:suffix})});
    await detail.locator("summary").click();
    await detail.getByLabel("Foto (URL opcional)").fill("/images/gustavo-editorial.png");
    await detail.getByRole("checkbox",{name:"Ativo",exact:true}).uncheck();
    await detail.getByRole("button",{name:"Salvar alterações",exact:true}).click();
    await expect(detail.locator("summary")).toContainText("Inativo");
    expect((await db.barberProfile.findUniqueOrThrow({where:{id:barber.id}})).avatarUrl).toBe("/images/gustavo-editorial.png");
    expect((await db.barberProfile.findUniqueOrThrow({where:{id:barber.id}})).isActive).toBe(false);
    await expect(page.getByRole("form",{name:"Configurações da barbearia"})).toBeVisible();
  } finally {
    const user=await db.user.findUnique({where:{email:`${suffix}@minimal.test`}});
    if(user) {await db.barberProfile.deleteMany({where:{userId:user.id}}); await db.user.delete({where:{id:user.id}});}
  }
});
