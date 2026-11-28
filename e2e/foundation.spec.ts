import { expect, test } from "@playwright/test";

test("health, manifest and placeholder respond without horizontal overflow", async ({ page }) => {
  const health = await page.request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: "ok", database: "connected" });
  const manifest = await page.request.get("/manifest.webmanifest");
  expect(await manifest.json()).toMatchObject({ name: "Minimal Barbearia", start_url: "/agendar", display: "standalone" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Corte preciso. Visual sem excesso." })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("real credentials issue an HttpOnly session with user ID and role", async ({ context }) => {
  const api = context.request;
  const csrf = await api.get("/api/auth/csrf");
  const { csrfToken } = await csrf.json() as { csrfToken: string };
  const response = await api.post("/api/auth/callback/credentials", {
    form: { csrfToken, email: "gustavo@minimal.test", password: "Minimal@2026", callbackUrl: "/" },
    headers: { "X-Auth-Return-Redirect": "1" },
  });
  expect(response.ok()).toBe(true);
  const session = await api.get("/api/auth/session");
  expect(await session.json()).toMatchObject({ user: { id: expect.any(String), email: "gustavo@minimal.test", role: "BARBER" } });
  const sessionCookie = (await context.cookies()).find((cookie) => cookie.name.includes("session-token"));
  expect(sessionCookie?.httpOnly).toBe(true);
  expect(sessionCookie?.sameSite).toBe("Lax");
  const providers = await api.get("/api/auth/providers");
  expect((await providers.json()).credentials).toBeDefined();
});
