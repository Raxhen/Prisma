#!/usr/bin/env node
// Revisa una pantalla de la app con la skill ds-a11y-checker, en modo claro y oscuro:
//   - pasa axe-core a toda la página (reglas 1, 3 y 4 de docs/accesibilidad.md);
//   - lista los encabezados en orden, para ver si hay un solo h1 y si se salta algún nivel (regla 4);
//   - recorre la página con Tab y dice, de cada parada, su nombre accesible, si se ve el
//     anillo de foco doble y si mide al menos 44 × 44 px (reglas 2 y 3).
//
// Uso, desde la raíz del repositorio y con la app arrancada (npm run dev):
//   node .claude/skills/ds-a11y-checker/revisar-pantalla.mjs http://localhost:3000/#/<pantalla> [--json]
//
// Sale con código 1 si axe encuentra fallos, si los encabezados no están en orden o si
// alguna parada de Tab no tiene nombre o no enseña el anillo. No cambia ningún archivo.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const url = process.argv[2]
const asJson = process.argv.includes('--json')
if (!url?.startsWith('http')) {
  console.error('Falta la dirección de la pantalla, por ejemplo: http://localhost:3000/#/antes')
  process.exit(2)
}
const require = createRequire(join(process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

const browser = await chromium.launch()
const report = []
for (const mode of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate((m) => (document.documentElement.dataset.theme = m), mode)
  await page.addScriptTag({ content: AXE })

  const axe = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ['violations'] })
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => [].concat(n.target).join(' ')).slice(0, 5) }))
  })

  const headings = await page.evaluate(() =>
    [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].map((h) => ({
      level: Number(h.getAttribute('aria-level') ?? h.tagName.slice(1)),
      text: h.textContent.trim().slice(0, 60),
    })),
  )
  const headingProblems = []
  if (headings.filter((h) => h.level === 1).length !== 1) headingProblems.push(`hay ${headings.filter((h) => h.level === 1).length} h1, y tiene que haber uno`)
  headings.forEach((h, i) => {
    const prev = i ? headings[i - 1].level : 0
    if (h.level > prev + 1) headingProblems.push(`«${h.text}» es h${h.level} después de un h${prev || 'ninguno'}: se salta un nivel`)
  })

  const tabs = []
  await page.locator('body').click({ position: { x: 1, y: 1 } }).catch(() => {})
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const st = getComputedStyle(el)
      const box = el.getBoundingClientRect()
      const ring = st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2 && /0px 0px 0px \d/.test(st.boxShadow)
      const name = (el.getAttribute('aria-label') || (el.labels?.[0]?.textContent) || el.textContent || el.getAttribute('title') || '').trim().slice(0, 50)
      return { tag: el.tagName.toLowerCase(), name, ring, size: `${Math.round(box.width)}×${Math.round(box.height)}`, small: box.width < 44 || box.height < 44, id: el.outerHTML.slice(0, 80) }
    })
    if (!stop || tabs.some((t) => t.id === stop.id)) break
    tabs.push(stop)
  }
  report.push({ mode, axe, headings, headingProblems, tabs })
  await page.close()
}
await browser.close()

const bad = report.some((r) => r.axe.length || r.headingProblems.length || r.tabs.some((t) => !t.name || !t.ring))
if (asJson) console.log(JSON.stringify(report, null, 2))
else {
  for (const r of report) {
    console.log(`\n== Modo ${r.mode}`)
    console.log(`axe: ${r.axe.length} fallo(s)`)
    for (const v of r.axe) console.log(`  ${v.id} (${v.impact}): ${v.help} → ${v.nodes.join(', ')}`)
    console.log(`Encabezados: ${r.headings.map((h) => `h${h.level} «${h.text}»`).join(' · ') || 'ninguno'}`)
    for (const p of r.headingProblems) console.log(`  ✗ ${p}`)
    console.log(`Tab: ${r.tabs.length} paradas`)
    for (const t of r.tabs) {
      const marks = [!t.name && 'sin nombre', !t.ring && 'sin anillo doble', t.small && 'menos de 44 × 44 px'].filter(Boolean)
      console.log(`  ${marks.length ? '✗' : '✓'} ${t.tag} «${t.name}» ${t.size}${marks.length ? ' · ' + marks.join(', ') : ''}`)
    }
  }
}
process.exit(bad ? 1 : 0)
