// Las métricas de las páginas Datos de Storybook (Salud del DS, Accesibilidad, Figma y
// Preparación para IA). Las usa npm run checks (scripts/checks.mjs) para escribir
// metrics/metrics.json. Cada función explica cómo calcula su número; las páginas de
// src/stories/datos/ repiten esa explicación al lado de cada número.

import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, read, readJson, exists } from './lib.mjs'

// ------------------------------------------------------------------ leer archivos

/** Lee los archivos del repositorio tal como están ahora. */
export const workingTree = {
  read: (file) => (exists(file) ? read(file) : null),
  list: (dir) => {
    try {
      return readdirSync(join(ROOT, dir)).map((f) => `${dir}${f}`)
    } catch {
      return []
    }
  },
}

/** Lee los archivos tal como estaban en un commit (para rellenar el histórico desde git). */
export function atCommit(commit) {
  const git = (args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 })
  return {
    read: (file) => {
      try {
        return git(['show', `${commit}:${file}`])
      } catch {
        return null
      }
    },
    list: (dir) => {
      try {
        return git(['ls-tree', '--name-only', `${commit}:${dir}`]).split('\n').filter(Boolean).map((f) => `${dir}${f}`)
      } catch {
        return []
      }
    },
  }
}

// ------------------------------------------------------------------ hallazgos de la auditoría

/**
 * Cuántos hallazgos de docs/audit.md siguen en el código, con la lista de
 * scripts/checks/auditoria.json. Un hallazgo sigue si su patrón aparece en su archivo (o, si
 * el archivo acaba en /, en algún componente de esa carpeta). Con «ausente», sigue si el
 * patrón NO aparece. Con «salvoEn», se da por arreglado si ese otro patrón aparece en ese
 * otro archivo. Si el archivo no existe, se da por arreglado (salvo con «ausente»).
 */
export function auditFindings(reader = workingTree) {
  const { hallazgos } = readJson('scripts/checks/auditoria.json')
  const textOf = (file) => {
    if (!file.endsWith('/')) return reader.read(file)
    const files = reader.list(file).filter((f) => f.endsWith('.tsx') && !f.includes('.stories.') && !f.includes('.test.'))
    return files.length ? files.map((f) => reader.read(f) ?? '').join('\n') : null
  }
  const present = []
  for (const h of hallazgos) {
    const text = textOf(h.archivo)
    let sigue
    if (text === null) sigue = Boolean(h.ausente)
    else {
      const found = new RegExp(h.patron, 'm').test(text)
      sigue = h.ausente ? !found : found
    }
    if (sigue && h.salvoEn) {
      const other = reader.read(h.salvoEn.archivo)
      if (other !== null && new RegExp(h.salvoEn.patron, 'm').test(other)) sigue = false
    }
    if (sigue) present.push(h.id)
  }
  return { total: hallazgos.length, presentes: present }
}

// ------------------------------------------------------------------ color de marca

/**
 * Cuántos tokens hay que tocar para cambiar el color de marca. Son los tonos de
 * primitive.color.brand que usa algún token (en modo claro o en oscuro, directamente o a
 * través de otro), más cualquier otro token con un color escrito igual que uno de ellos.
 * Lo ideal es uno: un solo color de partida del que salen los demás. null si todavía no
 * hay tokens/tokens.json o ningún token usa la marca (los componentes no usaban tokens).
 */
export function brandTokens(reader = workingTree) {
  const text = reader.read('tokens/tokens.json')
  if (text === null) return null
  const tokens = new Map()
  const walk = (node, path) => {
    if (node && typeof node === 'object' && '$value' in node) tokens.set(path.join('.'), node)
    else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) walk(v, [...path, k])
  }
  walk(JSON.parse(text), [])
  const alias = (v) => (typeof v === 'string' ? v.match(/^\{(.+)\}$/)?.[1] : null)
  const hexOf = (node) => (typeof node.$value === 'object' ? node.$value?.hex : typeof node.$value === 'string' && !alias(node.$value) ? node.$value : null)
  const brand = [...tokens.keys()].filter((p) => p.startsWith('primitive.color.brand.'))
  const used = new Set()
  for (const node of tokens.values()) {
    for (const v of [node.$value, node.$extensions?.['prisma.modes']?.dark]) {
      let target = alias(v)
      for (let i = 0; target && i < 10; i++) {
        if (target.startsWith('primitive.color.brand.')) used.add(target)
        target = tokens.has(target) ? alias(tokens.get(target).$value) : null
      }
    }
  }
  // Si ningún token usa la marca (solo había primitivos), no se puede medir.
  if (used.size === 0) return null
  const brandHex = new Set(brand.filter((p) => used.has(p)).map((p) => hexOf(tokens.get(p))?.toUpperCase()))
  const copies = [...tokens].filter(([p, n]) => !p.startsWith('primitive.color.brand.') && brandHex.has(hexOf(n)?.toUpperCase())).map(([p]) => p)
  return { count: used.size + copies.length, brandSteps: brand.length, used: [...used].sort(), copies: copies.sort() }
}

// ------------------------------------------------------------------ accesibilidad por componente

export const A11Y_RULES = ['contraste', 'teclado', 'nombre', 'lectura']
const KEYBOARD = new Set(['scrollable-region-focusable', 'tabindex', 'focus-order-semantics', 'nested-interactive', 'target-size', 'accesskeys'])
const NAME = /-name$|^label$|^label-title-only$|^aria-(input-field|toggle-field|command|meter|progressbar|tooltip|dialog|treeitem)-name$/
const CONTRAST = /^color-contrast/

/** A qué regla de docs/accesibilidad.md pertenece una regla de axe. */
export const ruleOfAxe = (id) => (CONTRAST.test(id) ? 'contraste' : KEYBOARD.has(id) ? 'teclado' : NAME.test(id) ? 'nombre' : 'lectura')

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/**
 * Para cada componente con contrato, si cumple cada una de las cuatro reglas de
 * docs/accesibilidad.md, con los resultados del check accesibilidad:
 * - contraste: ninguna pareja de npm run contrast que use sus tokens (o un semántico, que
 *   usan todos) falla, y axe no marca color-contrast en sus historias;
 * - teclado: tiene la historia Teclado, su prueba pasa y axe no marca reglas de teclado;
 * - nombre: axe no marca reglas de nombre accesible (button-name, label, aria-*-name…);
 * - lectura: axe no marca ninguna otra regla (encabezados, listas, aria, texto alternativo…).
 * Cada regla se mira en todas sus historias, en modo claro y oscuro.
 */
export function a11yByComponent(contractList, details) {
  const out = {}
  for (const c of contractList) {
    const storiesFile = c.file.replace(/\.tsx$/, '.stories.tsx')
    const stories = details.stories.filter((s) => s.file === storiesFile)
    const problems = Object.fromEntries(A11Y_RULES.map((r) => [r, []]))
    const prefix = `component.${kebab(c.name)}.`
    for (const line of details.contrast.lines ?? []) {
      if (line.includes(prefix) || !line.includes('component.')) problems.contraste.push(`No pasa el contraste: ${line.trim().replace(/^✗ /, '')}`)
    }
    if (!stories.length) for (const r of A11Y_RULES) problems[r].push('No tiene historias en Storybook: no se puede comprobar.')
    else if (!stories.some((s) => s.id.endsWith('--teclado'))) problems.teclado.push('Falta la historia Teclado.')
    for (const s of stories) {
      for (const [mode, r] of Object.entries(details.results.get(s.id) ?? {})) {
        if (r.playFailed && s.id.endsWith('--teclado')) problems.teclado.push(`La prueba de la historia Teclado falla (modo ${mode}).`)
        for (const id of r.violations ?? []) problems[ruleOfAxe(id)].push(`axe marca «${id}» en ${s.name}, modo ${mode}.`)
      }
    }
    out[c.name] = Object.fromEntries(A11Y_RULES.map((r) => [r, { ok: problems[r].length === 0, problems: [...new Set(problems[r])] }]))
  }
  return out
}

// ------------------------------------------------------------------ Figma por componente

/**
 * El estado de cada componente en Figma:
 * - sin pasar: no está en figma/components.json;
 * - desfasado: está, pero alguna propiedad no coincide con docs/figma-map.md, o su código,
 *   su contrato o su historia cambiaron después de pasarlo;
 * - alineado: está y coincide en todo.
 * Las diferencias dicen en qué propiedad está cada una (null si no es de una propiedad).
 */
export function figmaByComponent(components, driftErrors, expected) {
  const out = {}
  for (const c of components) {
    const differences = []
    const missing = !c.figmaUrl && c.figma.missing.some((m) => m.startsWith('No está en Figma'))
    if (missing) {
      for (const p of expected.get(c.name) ?? []) differences.push({ property: p.name, message: `Falta en Figma la propiedad «${p.name}».` })
    } else {
      for (const e of driftErrors.filter((e) => e.component === c.name)) differences.push({ property: e.property ?? null, message: e.message.replace(`${c.name}: `, '') })
      for (const m of c.figma.missing.filter((m) => m.startsWith('Figma tiene la versión'))) differences.push({ property: null, message: m })
    }
    out[c.name] = { state: missing ? 'sin pasar' : differences.length ? 'desfasado' : 'alineado', url: c.figmaUrl, differences }
  }
  return out
}

// ------------------------------------------------------------------ preparación para IA

let tracked
/** Los archivos del repositorio (los que sigue git y los nuevos que no ignora), para saber si existe una ruta. */
function trackedFiles() {
  tracked ??= execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean)
  return tracked
}

/**
 * Las rutas que cita un texto entre comillas invertidas y que no existen. Cuenta como ruta lo
 * que empieza por una carpeta o un archivo de la raíz del repositorio (src/, docs/,
 * AGENTS.md…), y como nombre suelto un archivo con extensión (tokens.json), que vale si
 * existe algún archivo con ese nombre. Una extensión sola (.test.tsx) o un token
 * (component.button.font-size.md) no son nombres de archivo. Lo demás (como color/gray/50, un nombre de Figma) no
 * es una ruta. Las rutas con < o * son plantillas, y no cuentan.
 */
function missingPaths(text, base = '') {
  const files = trackedFiles()
  const top = new Set(files.map((f) => f.split('/')[0]))
  const names = new Set(files.map((f) => f.split('/').at(-1)))
  const dirs = new Set(files.flatMap((f) => f.split('/').slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join('/'))))
  const found = (p) => files.includes(p) || dirs.has(p.replace(/\/$/, ''))
  const out = []
  for (const [, raw] of text.matchAll(/`([^`\s]+)`/g)) {
    const p = raw.replace(/:\d+(-\d+)?$/, '').replace(/^\.\//, '')
    if (/[<>*{}]/.test(p) || /^https?:/.test(p)) continue
    if (top.has(p.split('/')[0]) && (p.includes('/') || /\.\w+$/.test(p))) {
      if (!found(p) && !found(base + p)) out.push(p)
    } else if (!p.includes('/') && /^[A-Za-z0-9][\w.-]*\.(md|json|mjs|js|ts|tsx|css|yml)$/.test(p) && !/^(primitive|semantic|component)\./.test(p)) {
      if (!names.has(p)) out.push(p)
    }
  }
  return [...new Set(out)]
}

/**
 * Si un agente puede leer el DS: cuatro condiciones, cada una con lo que no cumple.
 * - AGENTS.md: existe, y todas las rutas y los comandos npm run que cita existen.
 * - Contratos: cada componente de src/components/ tiene contrato, y el check contracts no
 *   marca ningún fallo de esquema ni de código distinto del contrato.
 * - Prop map: docs/prop-map.md existe y el check prop-map pasa.
 * - Skills: cada carpeta de .claude/skills/ tiene SKILL.md con name y description, y las
 *   rutas que cita existen.
 */
export function aiReadable({ contractList, componentList, contractErrors, propMapCheck }) {
  const conditions = []
  const agents = exists('AGENTS.md') ? read('AGENTS.md') : null
  {
    const problems = []
    if (agents === null) problems.push('No existe AGENTS.md.')
    else {
      for (const p of missingPaths(agents)) problems.push(`Cita ${p}, que no existe.`)
      const scripts = Object.keys(readJson('package.json').scripts ?? {})
      for (const m of new Set([...agents.matchAll(/npm run ([\w:-]+)/g)].map((m) => m[1]))) if (!scripts.includes(m)) problems.push(`Cita npm run ${m}, que no está en package.json.`)
    }
    conditions.push({ id: 'agents', name: 'AGENTS.md', ok: problems.length === 0, problems })
  }
  {
    const problems = []
    const withContract = new Set(contractList.map((c) => c.file))
    for (const c of componentList) if (!withContract.has(c.file)) problems.push(`${c.file} no tiene contrato.`)
    // Solo cuentan los fallos de esquema y de código distinto del contrato, no los de tests.
    for (const e of contractErrors.filter((e) => !/test/i.test(e.message))) problems.push(e.message)
    conditions.push({ id: 'contratos', name: 'Contratos', ok: problems.length === 0, problems: [...new Set(problems)] })
  }
  {
    const problems = []
    if (!exists('docs/prop-map.md')) problems.push('No existe docs/prop-map.md.')
    for (const e of propMapCheck.errors) problems.push(e.message)
    conditions.push({ id: 'prop-map', name: 'Prop map', ok: problems.length === 0, problems })
  }
  {
    const problems = []
    const dir = '.claude/skills/'
    const skills = workingTree.list(dir)
    if (!skills.length) problems.push('No hay ninguna skill en .claude/skills/.')
    for (const s of skills) {
      const file = `${s}/SKILL.md`
      if (!exists(file)) {
        problems.push(`${s} no tiene SKILL.md.`)
        continue
      }
      const text = read(file)
      const front = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
      if (!/^name:\s*\S/m.test(front) || !/^description:\s*\S/m.test(front)) problems.push(`${file} no tiene name y description.`)
      for (const p of missingPaths(text, `${s}/`)) problems.push(`${file} cita ${p}, que no existe.`)
    }
    conditions.push({ id: 'skills', name: 'Skills', ok: problems.length === 0, problems, count: skills.length })
  }
  return conditions
}

/**
 * Si un agente usa bien el DS, con evals/resultados.json: por cada encargo, los intentos
 * desde main revisados por una persona que aciertan, de los que tocan (runsPerPrompt). Un
 * intento que falta o que no está revisado cuenta como no acertado.
 */
export function aiUsage(resultados) {
  const prompts = resultados.prompts.map((p) => {
    const reviewed = (block) => resultados[block].filter((i) => i.prompt === p.id && i.humanReviewed)
    const count = (list) => ({ reviewed: list.length, passed: list.filter((i) => i.passed).length })
    return { id: p.id, expected: resultados.runsPerPrompt, before: count(reviewed('before')), after: count(reviewed('after')) }
  })
  const expected = prompts.length * resultados.runsPerPrompt
  const passed = prompts.reduce((a, p) => a + p.after.passed, 0)
  const reviewed = prompts.reduce((a, p) => a + p.after.reviewed, 0)
  return { expected, reviewed, passed, prompts }
}

// ------------------------------------------------------------------ las notas

const pct = (part, total) => (total === 0 ? null : Math.round((100 * part) / total))

/**
 * La nota de cada área, de 0 a 100. Ninguna depende de cuántos componentes hay.
 * - componentes: la media, entre los componentes, de los criterios del ADR-004 que cumple
 *   cada uno (los que cuentan) más Figma.
 * - accesibilidad: de cada componente y cada una de las cuatro reglas, las que se cumplen.
 * - figma: los componentes alineados, más las variables de los tokens como una pieza más.
 * - evals: los intentos de main que aciertan, de todos los que tocan.
 * - ia: la media de «lo puede leer» (las condiciones que cumple) y «lo usa bien» (la de evals).
 */
export function scores({ components, a11y, figma, figmaVariablesOk, readable, usage }) {
  const perComponent = components.map((c) => {
    const counted = Object.values(c.criteria).filter((k) => k.counts !== false)
    return (counted.filter((k) => k.ok).length + (c.figma.ok ? 1 : 0)) / (counted.length + 1)
  })
  const cells = Object.values(a11y).flatMap((rules) => Object.values(rules))
  const figmaStates = Object.values(figma)
  const lee = pct(readable.filter((c) => c.ok).length, readable.length)
  const evals = pct(usage.passed, usage.expected)
  return {
    componentes: perComponent.length ? Math.round((100 * perComponent.reduce((a, b) => a + b, 0)) / perComponent.length) : null,
    accesibilidad: pct(cells.filter((c) => c.ok).length, cells.length),
    figma: pct(figmaStates.filter((f) => f.state === 'alineado').length + (figmaVariablesOk ? 1 : 0), figmaStates.length + 1),
    evals,
    ia: lee === null || evals === null ? null : Math.round((lee + evals) / 2),
  }
}

// ------------------------------------------------------------------ histórico desde git

/**
 * Los días anteriores a hoy que todavía no están en el histórico, con el último commit de
 * cada día (siguiendo la rama principal), desde que existe docs/audit.md. Para esos días
 * solo se pueden calcular los hallazgos de la auditoría y los tokens de la marca: los
 * checks no se pueden volver a pasar sobre el código antiguo.
 */
export function backfill(history, today) {
  let log
  try {
    log = execFileSync('git', ['log', '--first-parent', '--format=%H %cd', '--date=short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' })
  } catch {
    return []
  }
  const auditDate = execFileSync('git', ['log', '--diff-filter=A', '--format=%cd', '--date=short', '--', 'docs/audit.md'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').at(-1)
  const lastOfDay = new Map()
  for (const line of log.trim().split('\n').reverse()) {
    const [commit, date] = line.split(' ')
    lastOfDay.set(date, commit)
  }
  const known = new Set(history.map((h) => h.date))
  const out = []
  for (const [date, commit] of lastOfDay) {
    if (date >= today || known.has(date) || (auditDate && date < auditDate)) continue
    const reader = atCommit(commit)
    const audit = auditFindings(reader)
    const brand = brandTokens(reader)
    out.push({ date, commit, source: 'git', trend: { checkErrors: null, auditFindings: audit.presentes.length, brandTokens: brand?.count ?? null } })
  }
  return out
}
