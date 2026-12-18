#!/usr/bin/env node
// Revisa las historias de Storybook de un componente o de una pantalla, en modo claro y
// oscuro, con la skill ds-a11y-checker:
//   - recoge el resultado de axe-core que calcula Storybook (el de su panel Accessibility);
//   - dice si su prueba (play), como la de la historia Teclado, ha pasado o ha fallado.
//
// Uso, desde la raíz del repositorio y con Storybook compilado (npm run build-storybook):
//   node .claude/skills/ds-a11y-checker/revisar-historias.mjs <prefijo> [--json]
// <prefijo> es el comienzo del id de las historias: «componentes-button» para Button.
// Los ids están en storybook-static/index.json.
//
// Sale con código 1 si alguna historia tiene fallos. No cambia ningún archivo.

import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { join, extname, resolve } from 'node:path'
import { createRequire } from 'node:module'

const ROOT = process.cwd()
const STATIC = join(ROOT, 'storybook-static')
const prefix = process.argv[2]
const asJson = process.argv.includes('--json')
const require = createRequire(join(ROOT, 'package.json'))

if (!prefix) {
  console.error('Falta el prefijo de las historias, por ejemplo: componentes-button')
  process.exit(2)
}
if (!existsSync(join(STATIC, 'index.json'))) {
  console.error('No está Storybook compilado. Ejecuta antes: npm run build-storybook')
  process.exit(2)
}

const { chromium } = require('playwright')

const index = JSON.parse(readFileSync(join(STATIC, 'index.json'), 'utf8'))
const stories = Object.values(index.entries).filter((e) => e.type === 'story' && e.id.startsWith(prefix))
if (!stories.length) {
  console.error(`No hay historias que empiecen por «${prefix}». Mira los ids en storybook-static/index.json.`)
  process.exit(2)
}

// Un servidor de archivos mínimo para storybook-static.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const file = resolve(STATIC, '.' + (path === '/' ? '/index.html' : path))
  if (!file.startsWith(STATIC) || !existsSync(file)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
})
await new Promise((ok) => server.listen(0, ok))
const base = `http://localhost:${server.address().port}`

const browser = await chromium.launch()
const results = []
for (const story of stories) {
  for (const mode of ['light', 'dark']) {
    const page = await browser.newPage()
    // Storybook avisa por su canal cuando termina la historia: si su prueba (play) ha pasado,
    // y el resultado de axe-core, el mismo que enseña el panel Accessibility.
    await page.addInitScript(() => {
      window.__a11y = { finished: null, errors: [] }
      const watch = () => {
        const channel = window.__STORYBOOK_ADDONS_CHANNEL__
        if (!channel) return setTimeout(watch, 20)
        channel.on('storyFinished', (e) => (window.__a11y.finished = e))
        for (const name of ['playFunctionThrewException', 'unhandledErrorsWhilePlaying', 'storyThrewException', 'storyErrored']) {
          channel.on(name, (e) => {
            const list = Array.isArray(e) ? e : [e]
            for (const x of list) window.__a11y.errors.push(String(x?.message ?? x?.description ?? x).split('\n')[0].slice(0, 300))
          })
        }
      }
      watch()
    })
    await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story&globals=mode:${mode}`)
    await page.waitForFunction(() => window.__a11y?.finished, null, { timeout: 60000 }).catch(() => {})
    const { finished, errors } = await page.evaluate(() => ({
      finished: window.__a11y.finished && {
        status: window.__a11y.finished.status,
        violations: (window.__a11y.finished.reporters ?? [])
          .filter((r) => r.type === 'a11y')
          .flatMap((r) => r.result?.violations ?? [])
          .map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => [].concat(n.target).join(' ')).slice(0, 5) })),
      },
      errors: window.__a11y.errors,
    }))
    const hasPlay = Boolean(story.tags?.includes('play-fn'))
    let play = hasPlay ? 'pasa' : 'sin prueba'
    if (!finished) play = 'no termina'
    else if (errors.length) play = 'falla'
    results.push({ story: story.id, name: story.name, mode, play, errors, axe: finished?.violations ?? [] })
    await page.close()
  }
}
await browser.close()
server.close()

const bad = (r) => r.axe.length || ['falla', 'no termina'].includes(r.play)
const failed = results.filter(bad)
if (asJson) {
  console.log(JSON.stringify(results, null, 2))
} else {
  for (const r of results) {
    const mark = bad(r) ? '✗' : '✓'
    console.log(`${mark} ${r.story} (${r.mode}) · prueba: ${r.play} · axe: ${r.axe.length} fallo(s)`)
    for (const e of r.errors) console.log(`    prueba: ${e}`)
    for (const v of r.axe) console.log(`    axe ${v.id} (${v.impact}): ${v.help} → ${v.nodes.join(', ')}`)
  }
  console.log(`\n${results.length} revisiones, ${failed.length} con fallos.`)
}
process.exit(failed.length ? 1 : 0)
