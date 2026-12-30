#!/usr/bin/env node
// Herramienta de la skill ds-audit: saca lo que se puede medir del uso del design system.
// No cambia ningún archivo. Lo que da son datos y candidatos: la skill los comprueba en el
// código antes de convertirlos en hallazgos.
//
// 1. Uso: cuántas veces aparece cada componente (y cada pieza, como CardHeader) en las
//    pantallas, en src/App.tsx y dentro de otros componentes, contando también los que
//    llegan a una pantalla dentro de otro (Button dentro de Dialog). Con el scope de su contrato.
// 2. Uso por pantalla: de los elementos de cada pantalla, cuántos son componentes de Prisma,
//    cuántos son HTML hecho a mano (con clases que ponen color, texto, borde, radio o
//    sombra) y cuántos son solo estructura (sin clases, o solo de colocación y espaciado).
// 3. Candidatos a imitación: HTML que hace lo que hace un componente (un <button> en vez de
//    Button, un <div role="dialog"> en vez de Dialog…), HTML que copia los tokens de un
//    componente, y componentes de Prisma con estilos pisados (className que no solo coloca).
// 4. Tokens fantasma: clases que no generan ningún estilo en el CSS compilado (dist/) y que
//    tienen forma de token. Hace falta npm run build antes.
// 5. Usos para revisar las reglas: cada componente de Prisma en cada pantalla, con su línea y
//    los valores de texto de sus props (variant, size…).
//
// Uso:
//   npm run build
//   node .claude/skills/ds-audit/inventario.mjs                 informe en la terminal
//   node .claude/skills/ds-audit/inventario.mjs --json <archivo> además, los datos en JSON

import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import {
  ROOT, read, contracts, componentFiles, screenFiles, classesOf, jsxElements, exportedNames,
  tokenClasses, utilityOf, placement,
} from '../../../scripts/checks/lib.mjs'

const argv = process.argv.slice(2)
const jsonOut = argv.includes('--json') ? argv[argv.indexOf('--json') + 1] : null

const ds = exportedNames()
const contractList = contracts()
const screens = screenFiles()
const components = componentFiles()
const app = existsSync(join(ROOT, 'src/App.tsx')) ? [{ name: 'App', file: 'src/App.tsx' }] : []

// Cada pieza exportada (Card, CardHeader, CardFooter…) → el componente al que pertenece.
const ownerOf = new Map()
for (const c of contractList) {
  for (const m of read(c.file).matchAll(/^export function ([A-Z][A-Za-z0-9]*)/gm)) if (ds.has(m[1])) ownerOf.set(m[1], c.name)
}
const piecesOf = (name) => [...ownerOf].filter(([, o]) => o === name).map(([p]) => p)

// ------------------------------------------------------------------ 1. uso

/** Cuántas veces pinta cada archivo cada pieza de Prisma (sin contar las del propio componente). */
function counts(file, own = null) {
  const out = new Map()
  for (const el of jsxElements(file)) {
    const owner = ownerOf.get(el.name)
    if (owner && owner !== own) out.set(el.name, (out.get(el.name) ?? 0) + 1)
  }
  return out
}
const inside = new Map(contractList.map((c) => [c.name, counts(c.file, c.name)]))

function uso() {
  const out = {}
  for (const c of contractList) {
    out[c.name] = { scope: c.usage?.scope ?? null, where: c.usage?.where ?? null, pieces: {}, screens: 0, screensInside: 0, app: 0, insideComponents: [] }
    for (const p of piecesOf(c.name)) out[c.name].pieces[p] = { screens: [], app: 0, insideComponents: [] }
  }
  // Directo en pantallas y en App.
  for (const s of screens) {
    for (const [piece, n] of counts(s.file)) {
      const owner = ownerOf.get(piece)
      out[owner].pieces[piece].screens.push({ file: s.file, count: n })
      out[owner].screens += n
    }
  }
  for (const a of app) for (const [piece, n] of counts(a.file)) {
    out[ownerOf.get(piece)].pieces[piece].app += n
    out[ownerOf.get(piece)].app += n
  }
  // Dentro de otros componentes, y lo que eso lleva a las pantallas.
  for (const [host, m] of inside) {
    for (const [piece, n] of m) {
      const owner = ownerOf.get(piece)
      out[owner].pieces[piece].insideComponents.push({ component: host, count: n })
      if (!out[owner].insideComponents.includes(host)) out[owner].insideComponents.push(host)
      out[owner].screensInside += n * out[host].screens
    }
  }
  for (const c of Object.values(out)) c.unusedInScreens = c.screens === 0 && c.screensInside === 0
  return out
}

// ------------------------------------------------------------------ 2. uso por pantalla y 3. imitaciones

const tc = tokenClasses()
const place = placement()
const VISUAL_KINDS = new Set(['color', 'text', 'radius', 'shadow', 'font', 'utility'])
const VISUAL_UTILITY = /^(bg|text|border|rounded|shadow|ring|outline|font|leading|tracking|opacity|fill|stroke|decoration|underline|italic|uppercase|lowercase|capitalize)(-|$)/

/** true si la clase da aspecto (color, texto, borde, radio, sombra…) y no solo coloca. */
function isVisual(cls) {
  const u = utilityOf(cls)
  if (place.has(u)) return false
  const t = tc.get(u)
  if (t) return VISUAL_KINDS.has(t.kind)
  return VISUAL_UTILITY.test(u) || u.includes('[')
}

// Lo que hace un componente de Prisma, por etiqueta o por rol.
const BY_TAG = { button: 'Button', textarea: 'Textarea', dialog: 'Dialog' }
const BY_ROLE = { button: 'Button', dialog: 'Dialog', alertdialog: 'Dialog', switch: 'Switch', status: 'Toast', alert: 'Toast' }
const componentPrefix = new Map(contractList.map((c) => [c.name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(), c.name]))

function pantalla(file) {
  // Las clases de cada elemento, por la línea en la que empieza (classesOf sigue las variables).
  const byElement = new Map()
  for (const c of classesOf(file)) {
    const key = `${c.elementLine}@${c.element}`
    byElement.set(key, [...(byElement.get(key) ?? []), c.cls])
  }
  // Los iconos de Tabler Icons son la librería de iconos de Prisma (AGENTS.md): no cuentan.
  const icons = new Set([...read(file).matchAll(/import \{([^}]+)\} from '@tabler\/icons-react'/g)].flatMap((m) => m[1].split(',').map((n) => n.trim())))
  const elements = jsxElements(file).filter((el) => !icons.has(el.name)).filter((el) => el.name && !['Fragment', 'React.Fragment'].includes(el.name))
  const result = { file, icons: 0, prisma: 0, handmade: 0, structure: 0, other: 0, handmadeList: [], candidates: [], overridden: [], uses: [] }
  for (const el of elements) {
    const cls = byElement.get(`${el.line}@${el.name}`) ?? []
    const visual = cls.filter(isVisual)
    const attrs = Object.fromEntries([...el.attrs].filter(([, a]) => a.value !== null).map(([k, a]) => [k, a.value]))
    if (ds.has(el.name) && ownerOf.has(el.name)) {
      result.prisma++
      result.uses.push({ component: el.name, line: el.line, attrs })
      if (visual.length || el.attrs.has('style')) result.overridden.push({ component: el.name, line: el.line, classes: visual, style: el.attrs.has('style') })
      continue
    }
    if (/^[A-Z]/.test(el.name)) {
      // Un componente de la propia pantalla (como un EmptyState hecho dentro): se mira aparte.
      result.other++
      result.candidates.push({ line: el.line, element: el.name, why: `Componente definido fuera de Prisma: <${el.name}>. Mira si repite uno de Prisma o si falta uno.` })
      continue
    }
    if (visual.length) {
      result.handmade++
      result.handmadeList.push({ line: el.line, element: el.name, classes: visual })
    } else result.structure++
    const role = attrs.role
    const like = BY_ROLE[role] ?? BY_TAG[el.name] ?? (el.name === 'input' ? (role === 'switch' || attrs.type === 'checkbox' ? 'Switch' : 'Input') : null)
    if (like) result.candidates.push({ line: el.line, element: el.name, like, why: `<${el.name}${role ? ` role="${role}"` : ''}> hace lo que hace ${like}.` })
    for (const c of visual) {
      const prefix = [...componentPrefix.keys()].find((p) => utilityOf(c).match(new RegExp(`^[a-z-]+?-${p}-`)))
      if (prefix) result.candidates.push({ line: el.line, element: el.name, like: componentPrefix.get(prefix), why: `<${el.name}> usa «${c}», un token de ${componentPrefix.get(prefix)}: copia el componente.` })
    }
    if (['div', 'section', 'article', 'li'].includes(el.name) && visual.some((c) => /^bg-/.test(utilityOf(c))) && visual.some((c) => /^(border|shadow)/.test(utilityOf(c))) && visual.some((c) => /^rounded/.test(utilityOf(c)))) {
      result.candidates.push({ line: el.line, element: el.name, like: 'Card', why: `<${el.name}> con fondo, borde o sombra y radio: parece una Card.` })
    }
    if (el.name === 'span' && visual.some((c) => /^bg-/.test(utilityOf(c))) && visual.some((c) => /^rounded/.test(utilityOf(c)))) {
      result.candidates.push({ line: el.line, element: el.name, like: 'Badge', why: '<span> con fondo y radio: parece un Badge.' })
    }
  }
  const counted = result.prisma + result.handmade
  result.percent = counted ? Math.round((100 * result.prisma) / counted) : null
  return result
}

// ------------------------------------------------------------------ 4. tokens fantasma

function builtCss() {
  const dir = join(ROOT, 'dist/assets')
  if (!existsSync(dir)) return null
  const files = readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => join(dir, f))
  if (!files.length) return null
  files.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  return readFileSync(files[0], 'utf8')
}
const escapeClass = (cls) => cls.replace(/[^a-zA-Z0-9_-]/g, (ch) => `\\${ch}`)
// Clases que no generan CSS por sí solas, a propósito.
const MARKERS = /^(group|peer)(\/[\w-]+)?$/
const TOKEN_LIKE = /-(background|text|border|icon|space|radius|focus|primary|neutral|info|success|warning|danger|error|subtle|strong|inverse)(-|$)|^(text|bg|border|rounded|shadow|p|m|gap|size)-(?![\d.]+$|px$|auto$|full$)[a-z]+-[a-z]/

function fantasmas(css) {
  const out = []
  if (!css) return null
  const files = [...components, ...screens, ...app]
  for (const f of files) {
    for (const { cls, line, element } of classesOf(f.file)) {
      if (MARKERS.test(cls)) continue
      const re = new RegExp(`\\.${escapeClass(cls).replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}(?![a-zA-Z0-9_-])`)
      if (!re.test(css)) out.push({ file: f.file, line, element, cls, tokenLike: TOKEN_LIKE.test(utilityOf(cls)) })
    }
  }
  return out
}

// ------------------------------------------------------------------ informe

const data = {
  date: new Date().toISOString().slice(0, 10),
  uso: uso(),
  pantallas: screens.map((s) => pantalla(s.file)),
  fantasmas: fantasmas(builtCss()),
}

const lines = []
lines.push(`# Inventario del uso de Prisma (${data.date})`, '', '## 1. Uso', '')
lines.push('| Componente | scope | En pantallas | Dentro de otros, en pantallas | En App | Dentro de | ¿Sin usar en pantallas? |', '|---|---|---|---|---|---|---|')
for (const [name, u] of Object.entries(data.uso)) {
  lines.push(`| ${name} | ${u.scope ?? '—'} | ${u.screens} | ${u.screensInside} | ${u.app} | ${u.insideComponents.join(', ') || '—'} | ${u.unusedInScreens ? (u.scope === 'general' ? 'sí (general: problema)' : 'sí (specific: puede ser lo correcto)') : 'no'} |`)
}
lines.push('', 'Por pieza:', '')
for (const [name, u] of Object.entries(data.uso)) {
  for (const [piece, p] of Object.entries(u.pieces)) {
    const where = [...p.screens.map((s) => `${s.file} ×${s.count}`), ...(p.app ? [`src/App.tsx ×${p.app}`] : []), ...p.insideComponents.map((c) => `dentro de ${c.component} ×${c.count}`)]
    lines.push(`- ${piece}${piece === name ? '' : ` (de ${name})`}: ${where.join(', ') || 'en ningún sitio'}`)
  }
}
lines.push('', '## 2. Uso por pantalla', '')
for (const p of data.pantallas) {
  lines.push(`### ${p.file}: ${p.percent ?? '—'} % con componentes de Prisma`, '', `${p.prisma} de Prisma, ${p.handmade} de HTML a mano, ${p.structure} de estructura, ${p.other} componentes de fuera de Prisma.`, '')
  for (const h of p.handmadeList) lines.push(`- línea ${h.line}, <${h.element}>: ${h.classes.join(' ')}`)
  lines.push('')
}
lines.push('## 3. Candidatos a imitación (compruébalos en el código)', '')
for (const p of data.pantallas) {
  for (const c of p.candidates) lines.push(`- ${p.file}:${c.line}: ${c.why}`)
  for (const o of p.overridden) lines.push(`- ${p.file}:${o.line}: <${o.component}> con estilos pisados: ${[...o.classes, ...(o.style ? ['style={…}'] : [])].join(' ')}`)
}
lines.push('', '## 4. Clases que no generan ningún estilo', '')
if (data.fantasmas === null) lines.push('No hay CSS compilado en dist/assets: ejecuta npm run build y vuelve a pasar la herramienta.')
else if (!data.fantasmas.length) lines.push('Ninguna.')
else for (const g of data.fantasmas) lines.push(`- ${g.file}:${g.line}, <${g.element}>: «${g.cls}»${g.tokenLike ? ' (tiene forma de token: posible token fantasma)' : ''}`)
lines.push('', '## 5. Usos para revisar las reglas', '')
for (const p of data.pantallas) for (const u of p.uses) lines.push(`- ${p.file}:${u.line}: <${u.component}${Object.entries(u.attrs).map(([k, v]) => ` ${k}="${v}"`).join('')}>`)

console.log(lines.join('\n'))
if (jsonOut) writeFileSync(jsonOut, `${JSON.stringify(data, null, 2)}\n`)
