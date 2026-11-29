import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function run(script, args) {
  const result = spawnSync(process.execPath, [script, ...args], {
    stdio: "inherit",
    env: process.env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const prisma = require.resolve("prisma/build/index.js");
run(prisma, ["generate"]);

if (process.env.VERCEL === "1" && process.env.DATABASE_URL) {
  run(prisma, ["migrate", "deploy"]);
  if (process.env.ALLOW_DEMO_SEED === "true") {
    if (!process.env.npm_execpath) throw new Error("Run this build through npm run build.");
    run(process.env.npm_execpath, ["run", "db:seed"]);
  }
}

run(require.resolve("next/dist/bin/next"), ["build"]);
