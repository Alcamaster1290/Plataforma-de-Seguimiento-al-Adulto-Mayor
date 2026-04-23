#!/usr/bin/env node
/**
 * Publica la landing est\u00e1tica en la branch `gh-pages` sin usar GitHub
 * Actions (\u00fatil cuando la cuenta tiene el billing de Actions limitado).
 *
 * Flujo:
 *   1. npm run build:landing  \u2192 genera out/
 *   2. git worktree add -B gh-pages .gh-pages-worktree
 *   3. Limpia el worktree (git rm -rf) y copia el contenido de out/
 *   4. Commit + force push origin gh-pages
 *   5. Limpia el worktree
 *
 * Requisitos:
 *   - NEXT_PUBLIC_DEMO_URL apuntando al deploy de Vercel
 *   - Remote `origin` configurado con permisos de push
 *   - Repo con working tree limpio (se trabaja sobre branch separada, pero
 *     el worktree necesita que no haya staged changes en main para evitar
 *     conflictos de worktree).
 *
 * Uso:
 *   NEXT_PUBLIC_DEMO_URL=https://sis-sam.vercel.app \
 *     node scripts/deploy-gh-pages.mjs
 */

import { execSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, "..");
const OUT_DIR = join(ROOT, "out");
const WORKTREE_DIR = join(ROOT, ".gh-pages-worktree");
const BRANCH = "gh-pages";

function log(msg) {
  process.stdout.write(`\u2192 ${msg}\n`);
}

function run(cmd, opts = {}) {
  execSync(cmd, { stdio: "inherit", cwd: ROOT, ...opts });
}

function runIn(dir, cmd) {
  execSync(cmd, { stdio: "inherit", cwd: dir });
}

function cleanWorktree() {
  if (existsSync(WORKTREE_DIR)) {
    try {
      execSync(`git worktree remove --force "${WORKTREE_DIR}"`, {
        cwd: ROOT,
        stdio: "pipe",
      });
    } catch {
      /* si no est\u00e1 registrado como worktree, lo borramos a mano */
    }
    if (existsSync(WORKTREE_DIR)) {
      rmSync(WORKTREE_DIR, { recursive: true, force: true });
    }
  }
  // `git worktree prune` limpia referencias hu\u00e9rfanas
  try {
    execSync("git worktree prune", { cwd: ROOT, stdio: "pipe" });
  } catch {
    /* ignore */
  }
}

function buildLanding() {
  log("build:landing");
  run("npm run build:landing");
  if (!existsSync(OUT_DIR)) {
    throw new Error("out/ no existe tras el build");
  }
}

function setupWorktree() {
  cleanWorktree();
  log(`git worktree add -B ${BRANCH} "${WORKTREE_DIR}"`);
  // Si gh-pages ya existe en remoto, la resetamos a partir de HEAD actual
  // y despu\u00e9s limpiamos. Si no existe, -B la crea.
  run(`git worktree add -B ${BRANCH} "${WORKTREE_DIR}"`);
}

function stageStaticContent() {
  log("limpiando contenido previo del worktree");
  // Elimina todo excepto .git
  for (const entry of readdirSync(WORKTREE_DIR)) {
    if (entry === ".git") continue;
    rmSync(join(WORKTREE_DIR, entry), { recursive: true, force: true });
  }

  log("copiando out/ al worktree");
  for (const entry of readdirSync(OUT_DIR)) {
    cpSync(join(OUT_DIR, entry), join(WORKTREE_DIR, entry), {
      recursive: true,
    });
  }

  // .nojekyll es cr\u00edtico para que GH Pages sirva carpetas _next/
  const nojekyll = join(WORKTREE_DIR, ".nojekyll");
  if (!existsSync(nojekyll)) {
    writeFileSync(nojekyll, "");
    log("a\u00f1adido .nojekyll");
  }
}

function commitAndPush() {
  runIn(WORKTREE_DIR, "git add -A");
  // Si no hay cambios respecto al commit previo de gh-pages, evita fallo
  try {
    runIn(
      WORKTREE_DIR,
      `git -c user.name=landing-bot -c user.email=landing@bot.local commit -m "deploy: landing est\u00e1tica"`,
    );
  } catch {
    log("sin cambios respecto al \u00faltimo deploy, saltando commit");
  }
  log(`push forzado a origin/${BRANCH}`);
  runIn(WORKTREE_DIR, `git push --force origin ${BRANCH}`);
}

let exitCode = 0;
try {
  buildLanding();
  setupWorktree();
  stageStaticContent();
  commitAndPush();
  log("deploy completado. Activa GH Pages \u2192 Source: Deploy from a branch \u2192 gh-pages / (root)");
} catch (err) {
  console.error(err);
  exitCode = 1;
} finally {
  cleanWorktree();
}

process.exit(exitCode);
