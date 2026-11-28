import "dotenv/config";
import EmbeddedPostgres from "embedded-postgres";
import { Client } from "pg";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const url = new URL(process.env.DATABASE_URL);
if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("db:start only accepts a local DATABASE_URL");
const databaseDir = resolve(".postgres-local/data");
const pg = new EmbeddedPostgres({ databaseDir, user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password), port: Number(url.port || 5433), persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  postgresFlags: ["-h", "127.0.0.1"],
  onLog: () => {}, onError: () => {},
});
const probe = new Client({ connectionString: process.env.DATABASE_URL });
try {
  await probe.connect(); await probe.query("SELECT 1"); await probe.end();
  console.log("Local PostgreSQL already running."); process.exit(0);
} catch { await probe.end().catch(() => {}); }
if (!existsSync(resolve(databaseDir, "PG_VERSION"))) await pg.initialise();
await pg.start();
const admin = pg.getPgClient();
await admin.connect();
const name = decodeURIComponent(url.pathname.slice(1));
if (!/^[a-zA-Z0-9_]+$/.test(name)) throw new Error("Invalid local database name");
if (!(await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [name])).rowCount) await pg.createDatabase(name);
await admin.end();
console.log("Local PostgreSQL ready. Keep this process open; Ctrl+C stops the database safely.");
let stopping = false;
async function stop() { if (stopping) return; stopping = true; await pg.stop(); process.exit(0); }
process.on("SIGINT", stop); process.on("SIGTERM", stop);
setInterval(() => {}, 60_000);
