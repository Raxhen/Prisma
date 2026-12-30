#!/usr/bin/env node
// npm run checks: pasa los cinco checks de las reglas críticas de AGENTS.md, calcula el
// estado de cada componente (docs/adr/004-estado-de-componentes.md) y escribe:
//
// - docs/componentes.md: el estado de cada componente y qué le falta (generado);
// - metrics/metrics.json: el histórico, una entrada por fecha, que leen las páginas Datos de
//   Storybook: el estado de cada componente, la nota de cada área, la tendencia, la
//   accesibilidad y Figma por componente, y la preparación para IA (scripts/checks/metricas.mjs).
//   Los días sin entrada desde la auditoría se rellenan desde git (source: "git");
// - docs/relaciones.json: el mapa del design system: qué componentes usa cada uno, quién
//   lo usa (otros componentes y pantallas), cuántas veces aparece y qué tokens usa.
//
// Sale con error si algún check no pasa.
//
// Uso:
//   npm run checks                            pasa los checks y escribe los tres archivos.
//   npm run checks -- --check                 igual, pero no escribe: falla si docs/componentes.md
//                                             o docs/relaciones.json no están al día (lo usa CI).
//   npm run checks -- --reutilizar-storybook  no vuelve a compilar Storybook si ya está compilado.
//
// Cada check se puede pasar solo: node scripts/checks/<check>.mjs.

import { writeFileSync, mkdirSync, readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import {
  ROOT, read, readJson, exists, contracts, componentFiles, screenFiles, classesOf, utilityOf,
  tokenClasses, variableToToken, jsxElements, exportedNames, literalValues, lastCommit,
  hasFullHistory, placement, report,
} from './checks/lib.mjs'
import * as rawValues from './checks/raw-values.mjs'
import * as propMap from './checks/prop-map.mjs'
import * as contractsCheck from './checks/contracts.mjs'
import * as accesibilidad from './checks/accesibilidad.mjs'
import * as drift from './checks/drift.mjs'
import { figmaMap } from './checks/drift.mjs'
import { auditFindings, brandTokens, a11yByComponent, figmaByComponent, aiReadable, aiUsage, scores, backfill, atCommit } from './checks/metricas.mjs'

const argv = process.argv.slice(2)
const CHECK = argv.includes('--check')
const today = new Date().toISOString().slice(0, 10)

// ------------------------------------------------------------------ 1. los checks

const checks = []
for (const check of [rawValues, propMap, contractsCheck, accesibilidad, drift]) {
  const result = await check.run({ argv })
  report(result)
  checks.push(result)
}
const byId = Object.fromEntries(checks.map((c) => [c.id, c]))
const errorsOf = (id, component) => byId[id].errors.filter((e) => e.component === component)
const where = (e) => `${e.file}${e.line ? `:${e.line}` : ''}`

// ------------------------------------------------------------------ 2. tests de lógica

/** Ejecuta Vitest una vez y devuelve qué archivos de test pasan. */
function vitest() {
  const dir = mkdtempSync(join(tmpdir(), 'prisma-checks-'))
  const out = join(dir, 'vitest.json')
  spawnSync('npx', ['vitest', 'run', '--reporter=json', `--outputFile=${out}`], { cwd: ROOT, encoding: 'utf8' })
  const passed = new Map()
  if (existsSync(out)) {
    for (const r of JSON.parse(readFileSync(out, 'utf8')).testResults ?? []) {
      passed.set(r.name.replace(`${ROOT}/`, ''), r.status === 'passed')
    }
  }
  rmSync(dir, { recursive: true, force: true })
  return passed
}
const tests = vitest()

// ------------------------------------------------------------------ 3. el estado de cada componente

const resultados = readJson('evals/resultados.json')
const prompts = resultados.prompts.map((p) => ({ ...p, text: read(`evals/${p.file}`) }))
const figmaComponents = exists('figma/components.json') ? readJson('figma/components.json').components : []
const a11y = byId.accesibilidad.details

// Estados que pone el navegador y cómo se ven en una historia (ADR-004, criterio 2).
const INTRINSIC = {
  focus: 'teclado',
  'focus-visible': 'teclado',
  'focus-within': 'teclado',
  disabled: ['disabled'],
  checked: ['checked'],
  invalid: ['invalid', 'errorMessage'],
}

const mention = (text, word) => new RegExp(`(^|[^A-Za-z0-9-])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Za-z0-9-])`).test(text)

function criterion(ok, missing) {
  return { ok, missing: ok ? [] : missing }
}

function statusOf(contract) {
  const name = contract.name
  const file = contract.file
  const storiesFile = file.replace(/\.tsx$/, '.stories.tsx')
  const testFile = file.replace(/\.tsx$/, '.test.tsx')

  // 1. Contrato completo, y el código coincide con él.
  const c1 = errorsOf('contracts', name).map((e) => `${e.message} (${where(e)})`)

  // 2. Historias de todas sus variantes y estados, y test de lógica.
  const c2 = []
  const stories = a11y.stories.filter((s) => s.file === storiesFile)
  const storiesText = exists(storiesFile) ? read(storiesFile) : ''
  if (!stories.length) c2.push(`No tiene historias en Storybook (${storiesFile}).`)
  else {
    for (const p of contract.props.filter((p) => ['variant', 'size'].includes(p.name))) {
      for (const v of literalValues(p.type) ?? []) {
        if (!storiesText.includes(`'${v}'`) && !storiesText.includes(`"${v}"`)) c2.push(`Ninguna historia enseña ${p.name} «${v}».`)
      }
    }
    for (const s of contract.states.authored) {
      // Un estado se enseña con su prop o, como invalid, con la otra prop que lo pone (errorMessage).
      const props = [s.prop, ...(Array.isArray(INTRINSIC[s.name]) ? INTRINSIC[s.name] : [])]
      if (!props.some((prop) => mention(storiesText, prop))) c2.push(`Ninguna historia enseña el estado «${s.name}» (prop ${s.prop}).`)
    }
    const teclado = stories.some((s) => s.id.endsWith('--teclado'))
    if (!teclado) c2.push('Falta la historia Teclado.')
    for (const s of contract.states.intrinsic) {
      const how = INTRINSIC[s.name]
      if (how === 'teclado') continue
      if (how && !how.some((prop) => mention(storiesText, prop))) c2.push(`Ninguna historia enseña el estado «${s.name}».`)
    }
  }
  if (!exists(testFile)) c2.push(`Falta su test de lógica (${testFile}).`)
  else if (tests.get(testFile) !== true) c2.push(`Su test de lógica no pasa (${testFile}).`)

  // 3. Solo tokens.
  const c3 = errorsOf('raw-values', name).map((e) => `${e.message} (${where(e)})`)

  // 4. Accesibilidad.
  const c4 = []
  if (!a11y.contrast.ok) c4.push('npm run contrast tiene parejas que no pasan (docs/contraste.md).')
  c4.push(...errorsOf('accesibilidad', name).map((e) => e.message))

  // 5. Evals que lo usan: los que enlazan a su contrato en su checklist.
  const used = prompts.filter((p) => p.text.includes(contract.contractFile))
  const c5 = []
  for (const p of used) {
    const reviewed = resultados.after.filter((i) => i.prompt === p.id && i.humanReviewed)
    const passed = reviewed.filter((i) => i.passed).length
    if (reviewed.length < resultados.runsPerPrompt) c5.push(`El eval ${p.id} lo usa y tiene ${reviewed.length} de ${resultados.runsPerPrompt} intentos de main revisados.`)
    else if (passed < reviewed.length) c5.push(`El eval ${p.id} lo usa y acierta ${passed} de ${reviewed.length} intentos de main.`)
  }

  // Figma: está en figma/components.json, coincide con docs/figma-map.md y es del último
  // commit que cambió su código, su contrato o su historia.
  const fig = []
  const entry = figmaComponents.find((x) => x.name === name)
  if (!entry) fig.push('No está en Figma: falta pasar la skill components-to-figma.')
  else {
    fig.push(...errorsOf('drift', name).map((e) => e.message))
    const last = lastCommit([file, contract.contractFile, storiesFile])
    if (last && entry.commit !== last) {
      fig.push(`Figma tiene la versión del commit ${entry.commit.slice(0, 7)}, pero su código, su contrato o su historia cambiaron después, en ${last.slice(0, 7)}. Pasa la skill components-to-figma.`)
      if (!hasFullHistory()) console.log(`  ! ${name}: sin la historia entera de git no se puede asegurar qué commit cambió su código por última vez.`)
    }
  }

  const criteria = {
    contrato: criterion(c1.length === 0, c1),
    historias: criterion(c2.length === 0, c2),
    tokens: criterion(c3.length === 0, c3),
    accesibilidad: criterion(c4.length === 0, c4),
    evals: used.length === 0 ? { ok: true, counts: false, missing: [] } : { ...criterion(c5.length === 0, c5), counts: true, evals: used.map((p) => p.id) },
  }
  const figma = criterion(fig.length === 0, fig)
  const beta = Object.values(criteria).every((c) => c.ok)
  let state = beta ? (figma.ok ? 'stable' : 'beta') : 'draft'
  if (contract.deprecated) state = 'deprecated'
  return { name, file, contract: contract.contractFile, state, criteria, figma, figmaUrl: entry?.url ?? null, deprecated: contract.deprecated ?? null }
}

const components = contracts().map(statusOf)

// ------------------------------------------------------------------ 4. docs/componentes.md

const CRITERIA = [
  ['contrato', '1 · Contrato'],
  ['historias', '2 · Historias y test'],
  ['tokens', '3 · Solo tokens'],
  ['accesibilidad', '4 · Accesibilidad'],
  ['evals', '5 · Evals'],
]
const mark = (c) => (c.counts === false ? '— (no cuenta)' : c.ok ? '✅' : '❌')
const STATE_TEXT = {
  draft: '**draft**',
  beta: '**beta**',
  stable: '**stable**',
  deprecated: '**deprecated**',
}
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ')

function componentesMd() {
  const rows = components
    .map((c) => `| [${c.name}](../${c.file}) | ${STATE_TEXT[c.state]} | ${CRITERIA.map(([k]) => mark(c.criteria[k])).join(' | ')} | ${c.figma.ok ? (c.figmaUrl ? `[✅](${c.figmaUrl})` : '✅') : c.figmaUrl ? `[❌](${c.figmaUrl})` : '❌'} |`)
    .join('\n')
  const missing = components
    .map((c) => {
      const items = [
        ...CRITERIA.flatMap(([k, label]) => c.criteria[k].missing.map((m) => `- **${label}:** ${cell(m)}`)),
        ...c.figma.missing.map((m) => `- **Figma:** ${cell(m)}`),
      ]
      return `### ${c.name}\n\n${items.length ? items.join('\n') : 'No le falta nada.'}`
    })
    .join('\n\n')
  const coloc = placement().json
  const checksTable = checks.map((c) => `| \`${c.id}\` | ${c.ok ? '✅ pasa' : `❌ ${c.errors.length} fallo(s)`} |`).join('\n')
  const count = (s) => components.filter((c) => c.state === s).length

  return `# Estado de los componentes

> **Archivo generado** por \`scripts/checks.mjs\` (\`npm run checks\`). No lo edites a mano: el estado de cada componente se calcula con los criterios del [ADR-004](adr/004-estado-de-componentes.md). Si un estado no es el que esperabas, arregla el componente y vuelve a ejecutar \`npm run checks\`.

${components.length} componentes: ${count('stable')} stable, ${count('beta')} beta, ${count('draft')} draft y ${count('deprecated')} deprecated.

| Componente | Estado | ${CRITERIA.map(([, l]) => l).join(' | ')} | Figma |
|---|---|${CRITERIA.map(() => '---').join('|')}|---|
${rows}

- **draft:** existe, pero falla algún criterio. **beta:** cumple los cinco criterios y se puede usar en cualquier pantalla. **stable:** es beta y además está en Figma, igual que en el código. **deprecated:** ya no se usa en pantallas nuevas; es el único estado que se pone a mano, en el contrato.
- **5 · Evals:** «— (no cuenta)» quiere decir que ningún eval de \`evals/prompts/\` usa el componente (ninguno enlaza a su contrato en su checklist).
- La página **Datos/Estado de componentes** de Storybook enseña esta misma tabla, con lo que falta al pasar el ratón.

## Qué le falta a cada componente

${missing}

## Los criterios

Están en el [ADR-004](adr/004-estado-de-componentes.md). Así los comprueba \`npm run checks\`:

1. **Contrato:** el check \`contracts\` no tiene fallos del componente. Su contrato cumple \`contracts/contract.schema.json\`, sus props propias están en el código y al revés, con los mismos valores fijos y por defecto, sus tokens existen, está exportado en \`src/components/index.ts\` y tiene su test.
2. **Historias y test:** cada valor de \`variant\` y \`size\` del contrato y cada estado de \`states\` sale en su archivo de historias, y tiene su historia **Teclado**, que enseña el foco. Los estados \`hover\`, \`active\`, \`placeholder-shown\` y \`visited\` los pone el navegador al usar el componente y no se pueden fijar en una historia, así que no se comprueban. Su test de lógica existe y pasa con Vitest.
3. **Solo tokens:** el check \`raw-values\` no tiene fallos del componente: cada clase sale de un token de componente o es de colocación (la lista de abajo), y ninguna empieza por \`dark:\`.
4. **Accesibilidad:** \`npm run contrast\` no tiene parejas que fallen, y el check \`accesibilidad\` no tiene fallos del componente: todas sus historias pasan su prueba y el complemento de accesibilidad, en modo claro y oscuro, cada botón, campo, enlace e interruptor de sus historias mide al menos 44 × 44 px, contando su etiqueta, y tiene su historia **Teclado**.
5. **Evals:** cada eval que enlaza a su contrato tiene revisados los ${resultados.runsPerPrompt} intentos de \`main\` (\`runsPerPrompt\`), y aciertan todos. Un eval que todavía no se ha pasado no acierta.
- **Figma:** está en \`figma/components.json\`, el check \`drift\` no tiene fallos del componente (sus propiedades son las de \`docs/figma-map.md\`), y su \`commit\` es el último que cambió su código, su contrato o su historia.

## Los checks

| Check | Resultado |
|---|---|
${checksTable}

## Clases de colocación

Las clases de Tailwind que no salen de un token y que se pueden usar igualmente, porque no ponen ningún valor visual. Las usan los componentes y, en las pantallas, cualquier elemento: una pantalla solo puede llevar estas clases y las de espaciado de los tokens. Están en \`scripts/checks/colocacion.json\`: una clase nueva se añade allí, con su motivo, en la misma PR que la usa.

| Clases | Para qué |
|---|---|
${coloc.patterns.map((p) => `| \`${cell(p.pattern)}\` | ${cell(p.why)} |`).join('\n')}
${coloc.classes.map((c) => `| \`${c.class}\` | ${cell(c.why)} |`).join('\n')}
`
}

// ------------------------------------------------------------------ 5. docs/relaciones.json

function relaciones() {
  const ds = exportedNames()
  const all = contracts()
  const fileOf = new Map()
  for (const c of all) {
    const pieces = [...read(c.file).matchAll(/^export function ([A-Z][A-Za-z0-9]*)/gm)].map((m) => m[1]).filter((n) => ds.has(n))
    for (const p of pieces) fileOf.set(p, c.name)
  }
  const tc = tokenClasses()
  const toToken = variableToToken()
  const users = [
    ...componentFiles().map((f) => ({ ...f, kind: 'componente' })),
    ...screenFiles().map((f) => ({ ...f, kind: 'pantalla' })),
    ...(exists('src/App.tsx') ? [{ name: 'App', file: 'src/App.tsx', kind: 'app' }] : []),
  ]
  const out = {}
  for (const c of all) {
    const pieces = [...fileOf].filter(([, owner]) => owner === c.name).map(([p]) => p)
    const tokens = new Set()
    for (const { cls } of classesOf(c.file)) {
      const t = tc.get(utilityOf(cls))
      for (const v of t ? (t.variables ?? [t.variable]) : []) if (toToken.has(v)) tokens.add(toToken.get(v))
    }
    const uses = new Set()
    for (const el of jsxElements(c.file)) {
      const owner = fileOf.get(el.name)
      if (owner && owner !== c.name) uses.add(owner)
    }
    out[c.name] = { file: c.file, contract: c.contractFile, pieces, uses: [...uses].sort(), usedBy: [], appearances: 0, tokens: [...tokens].sort() }
  }
  for (const u of users) {
    const counts = new Map()
    for (const el of jsxElements(u.file)) {
      const owner = fileOf.get(el.name)
      if (owner && out[owner] && out[owner].file !== u.file) counts.set(owner, (counts.get(owner) ?? 0) + 1)
    }
    for (const [owner, n] of counts) {
      out[owner].usedBy.push({ file: u.file, kind: u.kind, count: n })
      out[owner].appearances += n
    }
  }
  return {
    $description: 'Mapa de Prisma, generado por npm run checks (scripts/checks.mjs). Para cada componente: sus piezas, qué componentes usa, quién lo usa (otros componentes, pantallas y la app) y cuántas veces, cuántas veces aparece en total y qué tokens usa. No se edita a mano.',
    generatedAt: today,
    components: out,
  }
}

// ------------------------------------------------------------------ 6. metrics/metrics.json

function metrics() {
  const file = 'metrics/metrics.json'
  const json = exists(file) ? readJson(file) : { $description: '', history: [] }
  json.$description =
    'Histórico de npm run checks (scripts/checks.mjs), una entrada por fecha. Si se ejecuta varias veces el mismo día, se queda la última. Cada entrada tiene: si pasa cada check (checks); el estado de cada componente y lo que cumple de cada criterio del ADR-004 (states, components); la nota de 0 a 100 de cada área (scores); la tendencia (trend): los fallos de los checks, los hallazgos de docs/audit.md que siguen en el código y los tokens que hay que tocar para cambiar el color de marca; qué hallazgos siguen (audit); los tokens de la marca (brand); la accesibilidad de cada componente por regla (a11y); el estado de cada componente en Figma (figma); y si un agente puede leer y usar bien el DS (ai). Las entradas con source: "git" son de días en los que no se pasó npm run checks: se calculan desde git con el código de ese día, y solo tienen los hallazgos y los tokens de la marca. Cómo se calcula cada número está en scripts/checks/metricas.mjs. No se edita a mano. La lista audits, al lado de history, la escribe la skill ds-audit (un resumen por auditoría), y npm run checks la deja como está.'
  const commit = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim() || null
  const contractList = contracts()
  const audit = auditFindings()
  const brand = brandTokens()
  const a11yDetail = a11yByComponent(contractList, byId.accesibilidad.details)
  const figmaDetail = figmaByComponent(components, byId.drift.errors, figmaMap())
  const variableErrors = byId.drift.errors.filter((e) => e.file === 'figma/variables.json').map((e) => e.message)
  const readable = aiReadable({ contractList, componentList: componentFiles(), contractErrors: byId.contracts.errors, propMapCheck: byId['prop-map'] })
  const usage = aiUsage(resultados)
  const entry = {
    date: today,
    commit,
    checks: Object.fromEntries(checks.map((c) => [c.id, { ok: c.ok, errors: c.errors.length }])),
    states: Object.fromEntries(['draft', 'beta', 'stable', 'deprecated'].map((s) => [s, components.filter((c) => c.state === s).length])),
    components: Object.fromEntries(components.map((c) => [c.name, { state: c.state, criteria: c.criteria, figma: { ...c.figma, url: c.figmaUrl } }])),
    scores: scores({ components, a11y: a11yDetail, figma: figmaDetail, figmaVariablesOk: variableErrors.length === 0, readable, usage }),
    trend: { checkErrors: checks.reduce((a, c) => a + c.errors.length, 0), auditFindings: audit.presentes.length, brandTokens: brand?.count ?? null },
    audit,
    brand,
    a11y: a11yDetail,
    figma: { variables: { ok: variableErrors.length === 0, problems: variableErrors }, components: figmaDetail },
    ai: { readable, usage },
  }
  const history = [...json.history.filter((h) => h.date !== today), entry]
  // Las entradas de antes de que existiera trend: se calcula con el código de su commit.
  for (const h of history.filter((h) => !h.trend && h.commit)) {
    const reader = atCommit(h.commit)
    h.trend = {
      checkErrors: h.checks ? Object.values(h.checks).reduce((a, c) => a + c.errors, 0) : null,
      auditFindings: auditFindings(reader).presentes.length,
      brandTokens: brandTokens(reader)?.count ?? null,
    }
  }
  history.push(...backfill(history, today))
  json.history = history.sort((a, b) => a.date.localeCompare(b.date))
  return json
}

// ------------------------------------------------------------------ 7. escribir o comprobar

const json = (data) => `${JSON.stringify(data, null, 2)}\n`
const outputs = [
  ['docs/componentes.md', componentesMd()],
  ['docs/relaciones.json', json(relaciones())],
]
let outdated = false
if (CHECK) {
  const sinFecha = (text) => text.replace(/"generatedAt": "[^"]*"/, '')
  for (const [file, content] of outputs) {
    const current = exists(file) ? read(file) : ''
    if (sinFecha(current) !== sinFecha(content)) {
      console.log(`✗ ${file} no está al día. Ejecuta npm run checks y sube el resultado.`)
      outdated = true
    }
  }
} else {
  mkdirSync(join(ROOT, 'metrics'), { recursive: true })
  outputs.push(['metrics/metrics.json', json(metrics())])
  for (const [file, content] of outputs) writeFileSync(join(ROOT, file), content)
  console.log(`Escritos ${outputs.map(([f]) => f).join(', ')}.`)
}

const failed = checks.filter((c) => !c.ok)
const states = ['stable', 'beta', 'draft', 'deprecated'].map((s) => `${components.filter((c) => c.state === s).length} ${s}`).join(', ')
console.log(`\nEstado de los componentes: ${states}.`)
if (failed.length || outdated) {
  console.log(`npm run checks falla: ${failed.length ? `no pasan ${failed.map((c) => c.id).join(', ')}` : ''}${failed.length && outdated ? '; ' : ''}${outdated ? 'hay archivos generados sin poner al día' : ''}.`)
  process.exit(1)
}
console.log('npm run checks pasa.')
