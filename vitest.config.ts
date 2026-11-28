import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Suites hit one real PostgreSQL: run files sequentially so lock/concurrency assertions stay deterministic.
  test: { environment: "node", include: ["tests/**/*.test.ts"], fileParallelism: false, testTimeout: 30_000, hookTimeout: 30_000 },
});
