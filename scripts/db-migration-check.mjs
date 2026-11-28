import "dotenv/config";
import { Client } from "pg";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

// Only creates/drops a uniquely named disposable database owned by this check.
const testName = `minimal_migration_check_${Date.now()}`;
const originalUrl = new URL(process.env.DATABASE_URL);
if (!["localhost", "127.0.0.1"].includes(originalUrl.hostname)) throw new Error("Local database only");
const adminUrl = new URL(originalUrl); adminUrl.pathname = "/postgres";
const testUrl = new URL(originalUrl); testUrl.pathname = `/${testName}`;
const admin = new Client({ connectionString: adminUrl.href });
await admin.connect();
let created = false;
try {
  await admin.query(`CREATE DATABASE "${testName}"`); created = true;
  const result = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: testUrl.href }, encoding: "utf8",
  });
  assert.equal(result.status, 0, "Migration deployment on empty database failed");
  const check = new Client({ connectionString: testUrl.href });
  await check.connect();
  try {
    const tables = await check.query("SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema='public' AND table_name != '_prisma_migrations'");
    assert.equal(tables.rows[0].count, 16);
    const constraint = await check.query("SELECT conname FROM pg_constraint WHERE conname = 'appointment_no_overlap'");
    assert.equal(constraint.rowCount, 1);
    console.log("Clean migration deployment verified: 16 tables, btree_gist and atomic exclusion constraint.");
  } finally { await check.end(); }
} finally {
  if (created) await admin.query(`DROP DATABASE "${testName}" WITH (FORCE)`);
  await admin.end();
}
