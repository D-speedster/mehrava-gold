/**
 * One-click local start (run by start.cmd).
 *
 *   1. Node.js version check
 *   2. .env from .env.example when missing
 *   3. npm ci when package-lock.json changed since the last install
 *   4. Prisma Client generate + pending migrations
 *   5. Seed only when the database has no products (never overwrites data)
 *   6. Production build when sources changed since the last build
 *   7. next start, then open the browser
 *
 * If the site is already running on the port, it only opens the browser.
 */
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 3000;
const SITE_URL = `http://localhost:${PORT}`;
const MIN_NODE_MAJOR = 18;

process.chdir(ROOT);
process.env.PRISMA_HIDE_UPDATE_MESSAGE = "1";
// This script runs the site locally; the production check requires SITE_URL, so point it here.
process.env.SITE_URL ||= SITE_URL;

/** npm / npx are .cmd files on Windows, so commands run through the shell as one fixed string. */
const SHELL = { stdio: "inherit", shell: true };

const step = (msg) => console.log(`\n> ${msg}`);
const ok = (msg) => console.log(`  ok: ${msg}`);

function fail(msg, hint) {
  console.error(`\n  ERROR: ${msg}`);
  if (hint) console.error(`  ${hint}`);
  process.exit(1);
}

function run(command, hint) {
  const res = spawnSync(command, SHELL);
  if (res.status !== 0) fail(`"${command}" failed.`, hint);
}

const mtime = (p) => (existsSync(p) ? statSync(p).mtimeMs : 0);

/** Newest modification time of a file or of any file under a directory. */
function newest(p) {
  if (!existsSync(p)) return 0;
  const st = statSync(p);
  if (!st.isDirectory()) return st.mtimeMs;
  return readdirSync(p).reduce((max, name) => Math.max(max, newest(path.join(p, name))), st.mtimeMs);
}

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

/** True when the site answers its health check (not just an open port). */
async function isSiteUp() {
  try {
    const res = await fetch(`${SITE_URL}/api/health`, { signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    return false;
  }
}

function openBrowser() {
  spawn("cmd", ["/c", "start", "", SITE_URL], { detached: true, stdio: "ignore" }).unref();
}

async function main() {
  console.log("MehrAva — local start");

  step("Checking Node.js");
  const major = Number(process.versions.node.split(".")[0]);
  if (major < MIN_NODE_MAJOR) fail(`Node.js ${MIN_NODE_MAJOR}+ is required (found ${process.versions.node}).`);
  ok(`Node.js ${process.versions.node}`);

  if (await isPortOpen(PORT)) {
    if (await isSiteUp()) {
      step(`Site is already running on ${SITE_URL}`);
      openBrowser();
      return;
    }
    fail(
      `Port ${PORT} is busy but the site does not answer (an earlier start may be stuck).`,
      "Close the other MehrAva window (or end the node.exe process in Task Manager) and run start.cmd again."
    );
  }

  step("Checking environment file");
  if (!existsSync(".env")) {
    copyFileSync(".env.example", ".env");
    ok(".env created from .env.example — set MEHRAVA_GOLD_API_TOKEN in it for the live gold rate.");
  } else {
    ok(".env found");
  }

  step("Checking dependencies");
  if (mtime("package-lock.json") > mtime("node_modules/.package-lock.json")) {
    run("npm ci", "Check your internet connection and run start.cmd again.");
  } else {
    ok("node_modules is up to date");
  }

  step("Preparing database");
  // npm ci already generates the client; regenerate only after a schema change (the engine file
  // cannot be replaced while another copy of the site has it open).
  if (mtime("prisma/schema.prisma") > mtime("node_modules/.prisma/client/index.js")) {
    run("npx prisma generate");
  } else {
    ok("database client is up to date");
  }
  run("npx prisma migrate deploy", "Make sure PostgreSQL is running and DATABASE_URL in .env is correct (see README).");

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  const productCount = await prisma.product.count().finally(() => prisma.$disconnect());
  if (productCount === 0) {
    run("npm run db:seed");
  } else {
    ok(`${productCount} products in database`);
  }

  step("Checking build");
  const sources = ["src", "public", "prisma", "package-lock.json", "next.config.ts", "tailwind.config.ts", "postcss.config.mjs", "tsconfig.json"];
  const builtAt = mtime(".next/BUILD_ID");
  if (Math.max(...sources.map(newest)) > builtAt) {
    run("npx next build");
  } else {
    ok("build is up to date");
  }

  step(`Starting site on ${SITE_URL} (close this window to stop it)`);
  // The server writes to a pipe, not straight to the console: a click in the console window
  // (QuickEdit selection) pauses console output, and that must not freeze the site with it.
  const server = spawn(`npx next start -p ${PORT}`, { shell: true, stdio: ["ignore", "pipe", "pipe"] });
  server.stdout.on("data", (d) => process.stdout.write(d));
  server.stderr.on("data", (d) => process.stderr.write(d));
  server.on("exit", (code) => process.exit(code ?? 0));

  for (let i = 0; i < 60; i++) {
    if (await isPortOpen(PORT)) {
      openBrowser();
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  console.error(`  Site did not answer on ${SITE_URL} within 30 seconds.`);
}

main().catch((err) => fail(err instanceof Error ? err.message : String(err)));
