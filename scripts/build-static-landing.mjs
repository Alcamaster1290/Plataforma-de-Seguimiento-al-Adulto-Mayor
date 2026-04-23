#!/usr/bin/env node
/**
 * Build de la landing como sitio est\u00e1tico para GitHub Pages.
 *
 * La app Next.js contiene rutas que NO son est\u00e1ticas (dashboards con
 * localStorage client-only, pero tambi\u00e9n /api/chat que usa el SDK de
 * Anthropic en el servidor). Para permitir `output: "export"` aislamos
 * temporalmente esas rutas del \u00e1rbol `src/app`, corremos `next build`
 * con EXPORT_MODE=static, y luego las restauramos.
 *
 * La carpeta `out/` resultante contiene solo la landing p\u00fablica `/`.
 */

import { execSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, "..");
const APP_DIR = join(ROOT, "src", "app");
const BACKUP_DIR = join(ROOT, ".static-export-backup");
const OUT_DIR = join(ROOT, "out");
const NEXT_CACHE_DIR = join(ROOT, ".next");

// Rutas a excluir del export est\u00e1tico (dashboards internos + APIs).
const EXCLUDED_ROUTES = ["api", "acceso", "doctor", "caregiver", "patient"];

function log(msg) {
  process.stdout.write(`\u2192 ${msg}\n`);
}

function moveExcludedRoutes() {
  if (existsSync(BACKUP_DIR)) {
    rmSync(BACKUP_DIR, { recursive: true, force: true });
  }
  mkdirSync(BACKUP_DIR, { recursive: true });
  for (const route of EXCLUDED_ROUTES) {
    const src = join(APP_DIR, route);
    if (existsSync(src)) {
      const dest = join(BACKUP_DIR, route);
      renameSync(src, dest);
      log(`stashed src/app/${route}`);
    }
  }
}

function restoreExcludedRoutes() {
  if (!existsSync(BACKUP_DIR)) return;
  for (const route of EXCLUDED_ROUTES) {
    const src = join(BACKUP_DIR, route);
    const dest = join(APP_DIR, route);
    if (existsSync(src)) {
      renameSync(src, dest);
      log(`restored src/app/${route}`);
    }
  }
  rmSync(BACKUP_DIR, { recursive: true, force: true });
}

function cleanNextCache() {
  if (existsSync(NEXT_CACHE_DIR)) {
    rmSync(NEXT_CACHE_DIR, { recursive: true, force: true });
    log("cleaned .next cache (evita types stale de rutas excluidas)");
  }
  if (existsSync(OUT_DIR)) {
    rmSync(OUT_DIR, { recursive: true, force: true });
  }
}

function runBuild() {
  log("next build (EXPORT_MODE=static)");
  execSync("next build", {
    stdio: "inherit",
    env: { ...process.env, EXPORT_MODE: "static" },
    cwd: ROOT,
  });
}

function postProcess() {
  // GH Pages sirve con Jekyll por defecto y Jekyll ignora carpetas que
  // empiezan con "_" (como _next). .nojekyll desactiva ese comportamiento.
  writeFileSync(join(OUT_DIR, ".nojekyll"), "");
  log("wrote out/.nojekyll");
}

let exitCode = 0;
try {
  cleanNextCache();
  moveExcludedRoutes();
  runBuild();
  postProcess();
  log("static landing build ready at out/");
} catch (err) {
  console.error(err);
  exitCode = 1;
} finally {
  restoreExcludedRoutes();
}

process.exit(exitCode);
