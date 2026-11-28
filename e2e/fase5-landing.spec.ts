import { expect, test } from "@playwright/test";

test.describe("Fase 5 — Landing Page Premium (/)", () => {
  test("renders real DB services, packages, barbers, JSON-LD, zero overflow, zero broken media and clean console", async ({
    page,
  }, testInfo) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/", { waitUntil: "networkidle" });

    // Hero H1 and primary CTA
    const h1 = page.getByRole("heading", { level: 1, name: "Corte preciso. Visual sem excesso." });
    await expect(h1).toBeVisible();
    const heroPrimaryCta = page.locator("#topo").getByRole("link", { name: "Agendar meu horário" });
    await expect(heroPrimaryCta).toBeVisible();

    // Mobile Hero Protection: CTA visible above the fold, header fits cleanly inside 390px, and sticky bar hidden while Hero is visible
    const isMobile = testInfo.project.name === "mobile";
    if (isMobile) {
      const headerBox = await page.locator("header").boundingBox();
      expect(headerBox).not.toBeNull();
      expect((headerBox?.x ?? -1)).toBeGreaterThanOrEqual(0);
      expect((headerBox?.x ?? 0) + (headerBox?.width ?? 9999)).toBeLessThanOrEqual(390);

      const menuBtn = page.getByRole("button", { name: "Abrir menu" });
      await expect(menuBtn).toBeVisible();
      const menuBox = await menuBtn.boundingBox();
      expect(menuBox).not.toBeNull();
      expect((menuBox?.x ?? 0) + (menuBox?.width ?? 9999)).toBeLessThanOrEqual(390);

      const ctaBox = await heroPrimaryCta.boundingBox();
      expect(ctaBox).not.toBeNull();
      expect((ctaBox?.y ?? 9999) + (ctaBox?.height ?? 0)).toBeLessThanOrEqual(844);

      const stickyBar = page.getByTestId("sticky-mobile-bar");
      await expect(stickyBar).toHaveAttribute("data-visible", "false");

      // Scroll past Hero -> sticky mobile bar becomes visible
      await page.locator("#servicos").scrollIntoViewIfNeeded();
      await expect(stickyBar).toHaveAttribute("data-visible", "true");
    }

    // Zero horizontal overflow
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    // Negative scope: ZERO WhatsApp / wa.me anywhere in DOM
    const hasWhatsApp = await page.evaluate(() => {
      const html = document.documentElement.innerHTML.toLowerCase();
      return html.includes("wa.me") || html.includes("whatsapp");
    });
    expect(hasWhatsApp).toBe(false);

    // JSON-LD BarberShop structured data
    const jsonLd = await page.evaluate(() => {
      const script = document.querySelector('script[type="application/ld+json"]');
      return script ? JSON.parse(script.textContent || "{}") : null;
    });
    expect(jsonLd).toMatchObject({
      "@type": "BarberShop",
      name: "Minimal Barbearia",
      telephone: "(35) 99881-0820",
      address: {
        streetAddress: "Rua Fernão Dias, 308A — Centro",
        addressLocality: "Perdões",
        addressRegion: "MG",
        postalCode: "37260-000",
      },
      geo: {
        latitude: -21.09706497,
        longitude: -45.09000778,
      },
    });
    expect(jsonLd.hasMap).toContain("-21.09706497,-45.09000778");

    // Real DB services (18 seed services) + Seg a Qua automatic promotion + category tabs filtering
    const serviceSection = page.locator("#servicos");
    await expect(serviceSection.getByRole("tab", { name: /Todos/i })).toHaveAttribute("aria-selected", "true");
    await expect(serviceSection.locator("article[data-service-name]")).toHaveCount(18);
    await expect(serviceSection.locator('article[data-has-promo="true"]')).toHaveCount(5);
    await expect(serviceSection.locator("del")).toHaveCount(5);

    const promoBanner = serviceSection.getByTestId("seg-qua-promo-banner");
    await expect(promoBanner).toBeVisible();
    await expect(promoBanner).toContainText("PROMOÇÃO AUTOMÁTICA · SEGUNDA A QUARTA");
    await expect(promoBanner).toContainText(
      "R$ 5,00 de desconto nos 5 serviços principais. De quinta a sábado, valor padrão cheio.",
    );

    const promoServices = [
      { name: "Corte", base: "R$ 35,00", promo: "R$ 30,00" },
      { name: "Corte e Barba", base: "R$ 55,00", promo: "R$ 50,00" },
      { name: "Corte, Barba e Sobrancelha", base: "R$ 60,00", promo: "R$ 55,00" },
      { name: "Corte e Sobrancelha", base: "R$ 43,00", promo: "R$ 38,00" },
      { name: "Barba", base: "R$ 25,00", promo: "R$ 20,00" },
    ];
    for (const item of promoServices) {
      const card = serviceSection.locator(`article[data-service-name="${item.name}"]`);
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute("data-has-promo", "true");
      await expect(card).toContainText("PROMO · SEG A QUA (-R$ 5)");
      await expect(card.locator("del")).toHaveText(item.base);
      await expect(card).toContainText(item.promo);
      await expect(card).toContainText(`Seg a Qua · ${item.base} Qui–Sáb`);
    }

    const regularServices = [
      { name: "Pezinho", price: "R$ 15,00" },
      { name: "Barboterapia", price: "R$ 30,00" },
      { name: "Corte Infantil", price: "R$ 35,00" },
    ];
    for (const item of regularServices) {
      const card = serviceSection.locator(`article[data-service-name="${item.name}"]`);
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute("data-has-promo", "false");
      await expect(card.locator("del")).toHaveCount(0);
      await expect(card).not.toContainText("PROMO");
      await expect(card).not.toContainText("Seg a Qua");
      await expect(card).toContainText(item.price);
    }

    await serviceSection.getByRole("tab", { name: /Barba/i }).click();
    await expect(serviceSection.getByRole("tab", { name: /Barba/i })).toHaveAttribute("aria-selected", "true");
    await expect(serviceSection.getByRole("heading", { name: "Barboterapia", exact: true })).toBeVisible();
    await expect(serviceSection.getByRole("heading", { name: "Corte Infantil", exact: true })).toHaveCount(0);
    await serviceSection.getByRole("tab", { name: /Todos/i }).click();

    // Real DB packages (3 packages) on light tonal rupture
    const packagesSection = page.locator("#pacotes");
    await expect(packagesSection).toHaveAttribute("data-surface", "light");
    await expect(packagesSection.getByRole("heading", { name: "4x Cortes e Barba" })).toBeVisible();
    await expect(packagesSection.getByRole("heading", { name: "Pacote 4 Cortes" })).toBeVisible();
    await expect(packagesSection.getByRole("heading", { name: "Pacote 4 Barbas" })).toBeVisible();

    // Real DB barbers (Thiago & Gustavo) with direct /agendar?barber=<slug> links
    const barbersSection = page.locator("#barbeiros");
    await expect(barbersSection.getByRole("link", { name: /Agendar com Thiago/i })).toHaveAttribute(
      "href",
      "/agendar?barber=thiago",
    );
    await expect(barbersSection.getByRole("link", { name: /Agendar com Gustavo/i })).toHaveAttribute(
      "href",
      "/agendar?barber=gustavo",
    );

    // F5-01: On mobile (390x844), barber portrait container and <img> fill 100% of card inner width (diff <= 1px)
    if (isMobile) {
      await barbersSection.scrollIntoViewIfNeeded();
      const barberWidths = await page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll("#barbeiros article"));
        return cards.map((card) => {
          const cardInnerWidth = card.clientWidth;
          const media = card.firstElementChild as HTMLElement | null;
          const img = media?.querySelector("img") ?? null;
          return {
            cardInnerWidth,
            mediaWidth: media ? media.getBoundingClientRect().width : 0,
            imgWidth: img ? img.getBoundingClientRect().width : null,
          };
        });
      });
      expect(barberWidths.length).toBeGreaterThanOrEqual(2);
      for (const item of barberWidths) {
        expect(item.cardInnerWidth).toBeGreaterThan(300);
        expect(Math.abs(item.mediaWidth - item.cardInnerWidth)).toBeLessThanOrEqual(1);
        if (item.imgWidth !== null) {
          expect(Math.abs(item.imgWidth - item.cardInnerWidth)).toBeLessThanOrEqual(1);
        }
      }
    }

    // Interactive Before & After slider + mandatory honesty labels
    const compareSection = page.locator("#antes-depois");
    await compareSection.scrollIntoViewIfNeeded();
    await expect(compareSection.getByText("Demonstração ilustrativa gerada por IA")).toBeVisible();
    const slider = compareSection.getByRole("slider", { name: "Comparar antes e depois" });
    await expect(slider).toHaveValue("50");
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("51");

    await compareSection.getByRole("tab", { name: "Demonstração 2" }).click();
    await expect(compareSection.getByText("Prévia provisória — tratamento de imagem")).toBeVisible();
    await expect(compareSection.getByText("Este par mostra apenas ajuste de imagem, não um corte.")).toBeVisible();

    // Location & Hours light rupture
    const locationSection = page.locator("#horarios");
    await expect(locationSection).toHaveAttribute("data-surface", "light");
    await expect(locationSection.getByText("Rua Fernão Dias, 308A — Centro")).toBeVisible();
    await expect(locationSection.getByText("08:00 às 20:00")).toBeVisible();

    // FAQ accordion interaction (including Seg-Qua promotion rule)
    const faqSection = page.locator("#duvidas");
    await faqSection.scrollIntoViewIfNeeded();
    const secondSummary = faqSection.locator("summary", { hasText: "Posso escolher qualquer barbeiro?" });
    await secondSummary.click();
    await expect(faqSection.getByText(/Qualquer disponível/)).toBeVisible();
    const promoFaqSummary = faqSection.locator("summary", {
      hasText: "Como funciona a promoção de segunda a quarta?",
    });
    await promoFaqSummary.click();
    await expect(faqSection.getByText(/recebem R\$ 5,00 de desconto automático/)).toBeVisible();

    // F5-02: Clear tonal separation between FAQ (#0A0A0A), Final CTA (#F4F3EF), and Footer (#050505)
    const finalCtaSection = page.locator("#agendar-agora");
    await expect(finalCtaSection).toHaveAttribute("data-surface", "light");
    const bottomSurfaces = await page.evaluate(() => {
      const faq = document.querySelector("#duvidas");
      const finalCta = document.querySelector("#agendar-agora");
      const footer = document.querySelector('footer[aria-label="Rodapé"]');
      return {
        faqBg: faq ? window.getComputedStyle(faq).backgroundColor : "",
        finalBg: finalCta ? window.getComputedStyle(finalCta).backgroundColor : "",
        footerBg: footer ? window.getComputedStyle(footer).backgroundColor : "",
      };
    });
    expect(bottomSurfaces.faqBg).toBe("rgb(10, 10, 10)");
    expect(bottomSurfaces.finalBg).toBe("rgb(244, 243, 239)");
    expect(bottomSurfaces.footerBg).toBe("rgb(5, 5, 5)");
    expect(bottomSurfaces.finalBg).not.toBe(bottomSurfaces.faqBg);
    expect(bottomSurfaces.finalBg).not.toBe(bottomSurfaces.footerBg);

    // Scroll through entire page to ensure lazy images load and zero elements stuck at opacity: 0
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);

    const mediaAndOpacityCheck = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll("img"));
      const brokenImgs: string[] = [];
      for (const img of imgs) {
        const style = window.getComputedStyle(img);
        if (style.display === "none") continue;
        // Skip hidden desktop/mobile variant containers
        const hiddenParent = img.closest("figure, div");
        if (hiddenParent && window.getComputedStyle(hiddenParent).display === "none") continue;
        if (!img.complete || img.naturalWidth === 0) {
          brokenImgs.push(img.getAttribute("src") || "(no src)");
        }
      }

      const stuckReveals = Array.from(document.querySelectorAll("[data-reveal]")).filter((el) => {
        const opacity = Number.parseFloat(window.getComputedStyle(el).opacity);
        return opacity < 0.9;
      }).length;

      return { brokenImgs, stuckReveals };
    });

    expect(mediaAndOpacityCheck.brokenImgs).toEqual([]);
    expect(mediaAndOpacityCheck.stuckReveals).toBe(0);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("reduced-motion renders 100% visible with zero stuck opacity", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "networkidle" });

    const stuckCount = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("[data-reveal]")).filter(
        (el) => Number.parseFloat(window.getComputedStyle(el).opacity) < 1,
      ).length;
    });
    expect(stuckCount).toBe(0);
    await context.close();
  });

  test("no-JS renders all content visible and FAQ usable natively", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1, name: "Corte preciso. Visual sem excesso." })).toBeVisible();
    await expect(page.locator("#servicos").getByTestId("seg-qua-promo-banner")).toBeVisible();
    await expect(page.locator('#servicos article[data-service-name="Corte"] del')).toHaveText("R$ 35,00");
    await expect(page.locator("#servicos").getByRole("heading", { name: "Corte e Barba", exact: true })).toBeVisible();
    await expect(page.locator("#pacotes").getByRole("heading", { name: "4x Cortes e Barba" })).toBeVisible();
    await expect(page.locator("#barbeiros").getByRole("heading", { name: "Thiago" })).toBeVisible();
    await expect(page.locator("#antes-depois").getByText("Demonstração ilustrativa gerada por IA")).toBeVisible();

    const stuckCount = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("[data-reveal]")).filter(
        (el) => Number.parseFloat(window.getComputedStyle(el).opacity) < 1,
      ).length;
    });
    expect(stuckCount).toBe(0);
    await context.close();
  });
});
