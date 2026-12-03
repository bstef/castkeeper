import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig(async () => {
  const migrations = await readD1Migrations(path.join(import.meta.dirname, "migrations"));

  return {
    plugins: [
      cloudflareTest({
        main: "./src/index.tsx",
        wrangler: { configPath: "./wrangler.toml" },
        miniflare: {
          // Vitest loads node:inspector inside the Worker, which our compatibility date is too old to provide. Without this flag every test file logs an error about it.
          compatibilityFlags: ["nodejs_compat", "enable_nodejs_inspector_module"],
          d1Databases: { DB: "DB" },
          bindings: {
            TEST_MIGRATIONS: migrations,
            EMAIL: "test@example.com",
            PASS: "test-password",
          },
        },
      }),
    ],
    test: {
      include: ["test/**/*.test.{ts,tsx}"],
    },
  };
});
