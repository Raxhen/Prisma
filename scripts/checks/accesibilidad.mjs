#!/usr/bin/env node
// Check accesibilidad (regla crítica 4 de AGENTS.md y docs/accesibilidad.md).
//
// 1. Contraste: ejecuta npm run contrast, que comprueba las parejas de color y fondo de
//    tokens/contrast-pairs.json y reescribe docs/contraste.md. Falla si alguna no pasa.
// 2. Storybook: compila Storybook y abre cada historia de cada componente y de cada
//    pantalla de src/screens/, en modo claro y en modo oscuro, en un navegador sin
//    ventana (Playwright). Cada historia pasa si su prueba (play, como la historia
//    Teclado) no falla y el complemento de accesibilidad (axe) no marca fallos.
//    Cada componente y cada pantalla tienen que tener su historia Teclado: una pantalla
//    sin historia en Storybook hace fallar el check.
// 3. Tamaño (ADR-001, P3): en cada historia, cada botón, campo, enlace e interruptor mide
//    al menos 44 × 44 px. Cuenta también su etiqueta, si al pulsarla se activa (como la
//    de un Switch). El complemento de accesibilidad solo pide 24 px (WCAG 2.2 AA).
//
// Uso: node scripts/checks/accesibilidad.mjs
//      node scripts/checks/accesibilidad.mjs --reutilizar-storybook   usa el storybook-static que ya hay.

import { execFileSync, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import { fallo, ROOT, readJson, exists, componentFiles, screenFiles, contracts, runIfMain } from './lib.mjs'

const MODES = { claro: 'light', oscuro: 'dark' }
const OUT = 'storybook-static'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }

function contrast() {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts/contrast.mjs')], { cwd: ROOT, encoding: 'utf8' })
  const failing = Number(r.stdout.match(/(\d+) no pasan/)?.[1] ?? NaN)
  const lines = r.stdout.split('\n').filter((l) => l.trim().startsWith('✗'))
  return { ok: r.status === 0 && failing === 0, failing, lines, output: r.stdout + r.stderr }
}

function serve(dir) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let file = join(dir, decodeURIComponent(req.url.split('?')[0]))
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
      if (!existsSync(file)) {
        res.writeHead(404)
        return res.end()
      }
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      createReadStream(file).pipe(res)
    })
    server.listen(0, () => resolve(server))
  })
}

// Se ejecuta en la página antes que Storybook: guarda los avisos del canal de Storybook
// que dicen cómo ha ido la historia (su prueba y la revisión de accesibilidad).
function listen() {
  window.__checks = []
  let channel
  Object.defineProperty(window, '__STORYBOOK_ADDONS_CHANNEL__', {
    configurable: true,
    get: () => channel,
    set: (value) => {
      channel = value
      const emit = value.emit.bind(value)
      value.emit = (name, ...args) => {
        try {
          const d = args[0]
          if (name === 'storyFinished') {
            window.__checks.push({
              name,
              status: d.status,
              a11y: (d.reporters ?? [])
                .filter((r) => r.type === 'a11y')
                .flatMap((r) => (r.result?.violations ?? []).map((v) => ({ id: v.id, help: v.help, targets: v.nodes.map((n) => String(n.target)) }))),
            })
          } else if (/Exception|Error|Errored|Missing/.test(name)) {
            const message = Array.isArray(d) ? d.map((e) => e?.message ?? String(e)).join(' | ') : (d?.message ?? d?.description ?? String(d))
            window.__checks.push({ name, message: String(message).split('\n')[0] })
          }
        } catch {
          // Un aviso que no se puede leer no cambia el resultado de la historia.
        }
        return emit(name, ...args)
      }
    },
  })
}

const MIN_TARGET = 44

// Se ejecuta en la página: los botones, campos, enlaces e interruptores que se ven y
// miden menos de MIN_TARGET px de ancho o de alto, contando su etiqueta.
function smallTargets(min) {
  const selector = 'button, a[href], input:not([type="hidden"]), textarea, select, [role="button"], [role="switch"], [role="link"]'
  const storybook = '#storybook-docs, .sb-wrapper, .sb-errordisplay, .sb-nopreview, .sb-preparing-story, .sb-preparing-docs'
  const big = (r) => r.width >= min && r.height >= min
  const out = []
  for (const el of document.querySelectorAll(selector)) {
    if (el.closest(storybook)) continue
    const candidates = [el, ...(el.labels ?? [])].filter((x) => x.checkVisibility?.({ visibilityProperty: true }) ?? true)
    if (candidates.length === 0) continue
    const rects = candidates.map((x) => x.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
    if (rects.length === 0 || rects.some(big)) continue
    const r = rects.reduce((a, b) => (b.width * b.height > a.width * a.height ? b : a))
    const name = (el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent || el.getAttribute('placeholder') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
    out.push(`«${name}» (${el.tagName.toLowerCase()}) mide ${Math.round(r.width)} × ${Math.round(r.height)} px`)
  }
  return out
}

async function runStory(page, base, story, mode) {
  await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story&globals=mode:${mode}`)
  try {
    await page.waitForFunction(() => window.__checks.some((e) => e.name === 'storyFinished' || /Missing|Errored|storyThrewException/.test(e.name)), null, { timeout: 30000 })
  } catch {
    return { ok: false, problems: ['La historia no ha terminado en 30 segundos.'], violations: [], playFailed: true }
  }
  const events = await page.evaluate(() => window.__checks)
  const finished = events.find((e) => e.name === 'storyFinished')
  const problems = []
  for (const e of events.filter((e) => e.name !== 'storyFinished')) problems.push(`La prueba falla: ${e.message}`)
  for (const v of finished?.a11y ?? []) problems.push(`Accesibilidad: ${v.id} (${v.help}) en ${v.targets.join(', ')}`)
  if (finished && finished.status !== 'success' && problems.length === 0) problems.push(`La historia ha terminado con el estado «${finished.status}».`)
  // El tamaño no cambia con el modo: se mide solo en el claro.
  const small = finished && mode === 'light' ? await page.evaluate(smallTargets, MIN_TARGET) : []
  for (const t of small) problems.push(`Tamaño: ${t}, y tiene que medir al menos ${MIN_TARGET} × ${MIN_TARGET} px (ADR-001, P3).`)
  // Para docs y métricas: qué reglas de axe fallan (un tamaño pequeño cuenta como target-size)
  // y si falla la prueba (play) de la historia.
  const violations = [...(finished?.a11y ?? []).map((v) => v.id), ...(small.length ? ['target-size'] : [])]
  const playFailed = events.some((e) => e.name !== 'storyFinished') || (finished && finished.status !== 'success' && (finished?.a11y ?? []).length === 0)
  return { ok: problems.length === 0 && finished?.status === 'success', problems, violations, playFailed: Boolean(playFailed) }
}

/** Abre cada historia en los dos modos. Devuelve los resultados por historia. */
export async function storybook(stories) {
  let chromium
  try {
    ;({ chromium } = await import('playwright'))
  } catch {
    throw new Error('Falta Playwright: ejecuta npm install (y npx playwright install chromium si no hay navegador).')
  }
  const server = await serve(join(ROOT, OUT))
  const base = `http://localhost:${server.address().port}`
  const browser = await chromium.launch()
  const queue = stories.flatMap((s) => Object.entries(MODES).map(([label, mode]) => ({ s, label, mode })))
  const results = new Map(stories.map((s) => [s.id, {}]))
  const worker = async () => {
    const page = await browser.newPage()
    await page.addInitScript(listen)
    for (let job = queue.shift(); job; job = queue.shift()) results.get(job.s.id)[job.label] = await runStory(page, base, job.s, job.mode)
    await page.close()
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  await browser.close()
  server.close()
  return results
}

export async function run({ argv = [] } = {}) {
  const errors = []
  const warnings = []

  // 1. Contraste.
  const c = contrast()
  if (!c.ok) {
    if (Number.isNaN(c.failing)) errors.push(fallo('scripts/contrast.mjs', null, `npm run contrast no ha terminado bien:\n${c.output}`))
    for (const line of c.lines) errors.push(fallo('docs/contraste.md', null, `No pasa el contraste: ${line.trim().replace(/^✗ /, '')}`))
  }

  // 2. Storybook.
  const reuse = argv.includes('--reutilizar-storybook') && exists(`${OUT}/index.json`)
  if (!reuse) execFileSync('npx', ['storybook', 'build', '--quiet', '--output-dir', OUT], { cwd: ROOT, stdio: 'ignore' })
  else warnings.push(`Se ha usado el ${OUT} que ya había, sin volver a compilar Storybook.`)
  const index = readJson(`${OUT}/index.json`)
  const stories = Object.values(index.entries)
    .filter((e) => e.type === 'story' && /^\.\/src\/(components|screens)\//.test(e.importPath))
    .map((e) => ({ id: e.id, title: e.title, name: e.name, file: e.importPath.replace(/^\.\//, '') }))
  const results = await storybook(stories)

  const owners = new Map(contracts().map((ct) => [ct.file, ct.name]))
  const targets = [
    ...componentFiles().map((x) => ({ ...x, kind: 'componente', owner: owners.get(x.file) ?? x.name })),
    ...screenFiles().map((x) => ({ ...x, kind: 'pantalla', owner: null })),
  ]
  for (const t of targets) {
    const storiesFile = t.file.replace(/\.tsx$/, '.stories.tsx')
    const own = stories.filter((s) => s.file === storiesFile)
    if (own.length === 0) {
      errors.push(fallo(storiesFile, null, `La ${t.kind} ${t.name} no tiene historias en Storybook${t.kind === 'pantalla' ? '' : ''}: no se pueden probar su teclado ni su accesibilidad.`, t.owner))
      continue
    }
    if (!own.some((s) => s.id.endsWith('--teclado'))) errors.push(fallo(storiesFile, null, `Falta la historia Teclado de ${t.name}.`, t.owner))
    for (const s of own) {
      for (const [label, r] of Object.entries(results.get(s.id))) {
        for (const p of r.problems) errors.push(fallo(storiesFile, null, `${s.title} → ${s.name}, modo ${label}: ${p}`, t.owner))
      }
    }
  }

  return {
    id: 'accesibilidad',
    ok: errors.length === 0,
    errors,
    warnings,
    summary: `Contraste: ${Number.isNaN(c.failing) ? '?' : c.failing} pareja(s) que no pasan. Storybook: ${stories.length} historias de componentes y pantallas, en modo claro y oscuro.`,
    details: { contrast: c, stories, results, targets },
  }
}

await runIfMain(import.meta.url, run)
