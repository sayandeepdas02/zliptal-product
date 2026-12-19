import { bindings, defineConfig, defineWorker, triggers } from "cf/config";
import { OPTIONAL_SECRETS, OPTIONAL_SETTINGS, REQUIRED_SECRETS, REQUIRED_SETTINGS } from "./cloudflare.env.ts";

/**
 * Workers expose only declared bindings on process.env (see cloudflare.env.ts for the contract).
 * Secrets are uploaded with the deploy (`npm run cf:deploy`, which reads them from the environment
 * or a dotenv file); settings are plain variables. Optional entries are declared only when a value
 * is supplied, so a switched-off integration needs no placeholder.
 */
const supplied = (name: string) => (process.env[name] ?? "") !== "";
const secrets = [...REQUIRED_SECRETS, ...OPTIONAL_SECRETS.filter(supplied)];
const settings = [...REQUIRED_SETTINGS, ...OPTIONAL_SETTINGS.filter(supplied)];

export default defineConfig({
  worker: defineWorker({
    name: process.env.CF_WORKER_NAME || "zliptal-web",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-18",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    // The Worker's cron (see triggers) drains retries and delayed jobs.
    observability: { enabled: true },
    // Run next to the database: each request makes many sequential Mongo round trips on a fresh
    // connection, so the Worker-to-Atlas distance matters far more than the visitor-to-Worker one.
    // Set CF_PLACEMENT_REGION to the Atlas cluster's cloud region, e.g. "aws:ap-south-1".
    ...(process.env.CF_PLACEMENT_REGION ? { placement: { region: process.env.CF_PLACEMENT_REGION } } : {}),
    // Custom domains (comma-separated, e.g. "zliptal.com,www.zliptal.com"); the zone must be on this account.
    ...(process.env.CF_DOMAINS ? { domains: process.env.CF_DOMAINS.split(",").map((d) => d.trim()).filter(Boolean) } : {}),
    triggers: [triggers.scheduled({ schedule: "*/15 * * * *" })],
    env: {
      ASSETS: bindings.assets(),
      ...Object.fromEntries(secrets.map((name) => [name, bindings.secret()])),
      ...Object.fromEntries(settings.map((name) => [name, bindings.text(process.env[name] ?? (name === "AUTH_ALLOW_TEST_TOKENS" ? "false" : ""))])),
      // Workers do not set NODE_ENV, and the app treats an unset value as development (test tokens on,
      // stack traces in errors, mock fallbacks). Every deployed Worker, staging included, runs as production.
      NODE_ENV: bindings.text("production"),
    },
  }),
});
