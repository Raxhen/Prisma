#!/usr/bin/env node
// Genera docs/figma-map.md a partir de contracts/*.json y figma/reglas.json:
// por cada componente, qué propiedad de Figma le toca a cada prop del código,
// qué regla lo decide y por qué, y los nombres de sus capas (las partes de anatomy).
//
// Uso:
//   npm run figma-map               escribe docs/figma-map.md.
//   npm run figma-map -- --check    solo comprueba que está al día; no escribe nada.
//
// No edites docs/figma-map.md a mano: cambia los contratos o figma/reglas.json y
// vuelve a ejecutar este script. Si una prop no encaja en ninguna regla y no tiene
// excepción en su contrato (figmaExceptions), el script da error.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const RULES_FILE = 'figma/reglas.json'
const OUT = 'docs/figma-map.md'
const CHECK = process.argv.includes('--check')

const reglas = JSON.parse(readFileSync(join(ROOT, RULES_FILE), 'utf8'))
const rule = Object.fromEntries(reglas.rules.map((r) => [r.id, r]))
const TYPES = new Set(reglas.types)

const contracts = readdirSync(join(ROOT, 'contracts'))
  .filter((f) => f.endsWith('.json') && f !== 'contract.schema.json')
  .sort()
  .map((f) => ({ ...JSON.parse(readFileSync(join(ROOT, 'contracts', f), 'utf8')), contractFile: `contracts/${f}` }))

const errors = []

// ---------------------------------------------------------------- qué es cada prop

const isEvent = (p) => /^on[A-Z]/.test(p.name)
const isBoolean = (p) => p.type.trim() === 'boolean'
const isList = (p) => /\[\]\s*$/.test(p.type.trim()) || /^(ReadonlyArray|Array)</.test(p.type.trim())
const isTextLike = (p) => ['string', 'ReactNode'].includes(p.type.trim())
const EXCLUDED_NAMES = new Set(['id', 'ref', 'key', 'className', 'style'])

// Valores de una lista cerrada: 'a' | 'b' | 'c' o 2 | 3 | 4. null si el tipo no lo es.
function fixedValues(type) {
  const parts = type.split('|').map((s) => s.trim())
  if (parts.length < 2) return null
  const values = []
  for (const part of parts) {
    const text = part.match(/^'([^']*)'$/)
    if (text) values.push(text[1])
    else if (/^-?\d+(\.\d+)?$/.test(part)) values.push(part)
    else return null
  }
  return values
}

function hasOptionalPart(contract, name) {
  return contract.anatomy.some((a) => a.part === name && a.optional)
}

function isSlot(contract, p) {
  if (p.type.trim() !== 'ReactNode') return false
  if (rule.slot.names.includes(p.name)) return true
  return p.name === 'children' && contract.anatomy.some((a) => a.part === 'content')
}

// La primera regla que encaja, en el orden de figma/reglas.json. Cada prueba devuelve
// por qué encaja esta prop en concreto (el «por qué» de docs/figma-map.md), o false.
function matchRule(contract, p) {
  const c = (s) => `\`${s}\``
  const tests = {
    excluded: () => {
      if (isEvent(p)) return 'Es un evento: dice qué pasa, no cómo se ve.'
      if (/^aria-/.test(p.name)) return 'Es un atributo de accesibilidad: lo lee el lector de pantalla y no se ve.'
      if (/^data-/.test(p.name)) return 'Son datos propios: no se ven.'
      if (p.name === 'className' || p.name === 'style') return 'Solo coloca el componente en la pantalla.'
      if (EXCLUDED_NAMES.has(p.name)) return 'Solo conecta el componente con el resto del código.'
      if (p.inherited && !isBoolean(p)) return 'Es un atributo de HTML que el componente pasa a su elemento.'
      return false
    },
    icon: () =>
      rule.icon.names.includes(p.name) &&
      (p.required
        ? 'Es un icono obligatorio: se elige entre los componentes de la página Icons.'
        : 'Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta.'),
    'boolean-part': () =>
      isBoolean(p) && hasOptionalPart(contract, p.name) && `Solo enseña u oculta la capa ${c(p.name)}.`,
    'boolean-look': () => isBoolean(p) && 'Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa.',
    list: () => isList(p) && 'Es una lista: la variante dice cuántos elementos se ven.',
    'fixed-values': () => fixedValues(p.type) !== null && 'Tiene unos valores fijos, los mismos que en el código.',
    slot: () =>
      isSlot(contract, p) &&
      (p.name === 'children'
        ? `Es el contenido de la capa ${c('content')}: un hueco donde va otra cosa, que se pone a mano.`
        : 'Es un hueco donde va otra cosa, que se pone a mano.'),
    text: () => isTextLike(p) && p.required && 'Es un texto obligatorio: siempre se ve.',
    'text-optional': () =>
      isTextLike(p) && !p.required && 'Es un texto opcional: la booleana con punto lo enseña u oculta.',
  }
  for (const r of reglas.rules) {
    if (!tests[r.id]) {
      errors.push(`${RULES_FILE}: la regla «${r.id}» no la conoce scripts/figma-map.mjs.`)
      continue
    }
    const why = tests[r.id]()
    if (why) return { rule: r, why }
  }
  return null
}

// Las propiedades de Figma de una prop según su regla.
function figmaProps(r, p) {
  return r.figma
    .filter((f) => !f.onlyIfOptional || !p.required)
    .map((f) => {
      const out = { name: f.name.replace('{prop}', p.name), type: f.type }
      if (f.values === '{values}') out.values = fixedValues(p.type)
      else if (f.values) out.values = f.values
      // El valor por defecto solo se sabe cuando la propiedad es una variante: el del
      // contrato, o el primero si no tiene. El de un texto o un icono sale de la historia
      // principal (components-to-figma), no del contrato.
      if (out.values) {
        const own = p.default === null ? null : String(p.default).replace(/^'(.*)'$/, '$1')
        out.default = own !== null && out.values.includes(own) ? own : out.values[0]
      }
      return out
    })
}

// ---------------------------------------------------------------- un componente

function mapComponent(c) {
  const exceptions = Object.fromEntries((c.figmaExceptions ?? []).map((e) => [e.prop, e]))
  for (const name of Object.keys(exceptions)) {
    if (!c.props.some((p) => p.name === name)) {
      errors.push(`${c.contractFile}: figmaExceptions habla de «${name}», que no está en sus props.`)
    }
  }

  const rows = []
  for (const p of c.props) {
    const exception = exceptions[p.name]
    if (exception) {
      rows.push({ prop: p, figma: exception.figma, rule: 'exception', why: exception.reason })
      continue
    }
    const match = matchRule(c, p)
    if (!match) {
      errors.push(
        `${c.contractFile}: la prop «${p.name}» (${p.type}) no encaja en ninguna regla de ${RULES_FILE}. Añádela a figmaExceptions de su contrato.`,
      )
      continue
    }
    rows.push({ prop: p, figma: figmaProps(match.rule, p), rule: match.rule.id, why: match.why })
  }

  // state: la única propiedad que solo existe en Figma.
  const only = reglas.figmaOnly
  const found = new Set(c.states.intrinsic.map((s) => only.fromIntrinsic[s.name]).filter(Boolean))
  if (found.size > 0) {
    const values = only.property.values.filter((v) => v === 'default' || found.has(v))
    const from = c.states.intrinsic.filter((s) => only.fromIntrinsic[s.name]).map((s) => `\`${s.name}\``)
    rows.push({
      prop: null,
      figma: [{ ...only.property, values, default: 'default' }],
      rule: only.id,
      why: `Dibuja los estados que pone el navegador (${from.join(', ')}). Solo lleva default y los que tiene el componente.`,
    })
  }

  // Figma no deja dos propiedades con el mismo nombre en un componente.
  const seen = new Set()
  for (const row of rows) {
    for (const f of row.figma) {
      if (!TYPES.has(f.type)) errors.push(`${c.contractFile}: «${f.name}» tiene el tipo ${f.type}, que no es de Figma.`)
      if (seen.has(f.name)) errors.push(`${c.contractFile}: la propiedad de Figma «${f.name}» sale dos veces.`)
      seen.add(f.name)
    }
  }
  return rows
}

// ---------------------------------------------------------------- docs/figma-map.md

const code = (s) => `\`${s}\``
// Las capas de Figma se llaman como las partes de anatomy, en camelCase como las props: icon-start → iconStart.
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase())
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ')

function propLabel(c, p) {
  // Las props de las piezas (como CardHeader) empiezan su descripción por «Pieza:».
  const piece = p.description.match(/^([A-Z][A-Za-z0-9]*):/)
  const owner = piece && piece[1] !== c.name ? ` (${piece[1]})` : ''
  return `${code(p.name)}${owner}`
}

function renderRows(c, rows) {
  const lines = [
    '| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |',
    '|---|---|---|---|---|---|---|',
  ]
  for (const row of rows) {
    const prop = row.prop ? propLabel(c, row.prop) : '— (solo Figma)'
    const names = row.figma.length ? row.figma.map((f) => code(f.name)).join('<br>') : '—'
    const types = row.figma.length ? row.figma.map((f) => code(f.type)).join('<br>') : '—'
    const values = row.figma.length
      ? row.figma.map((f) => (f.values ? f.values.map(code).join(', ') : '—')).join('<br>')
      : '—'
    const defaults = row.figma.length ? row.figma.map((f) => (f.default !== undefined ? code(f.default) : '—')).join('<br>') : '—'
    lines.push(`| ${prop} | ${names} | ${types} | ${values} | ${defaults} | ${code(row.rule)} | ${cell(row.why)} |`)
  }
  return lines.join('\n')
}

let md = `# Mapa de Figma

> **Archivo generado** por \`scripts/figma-map.mjs\` a partir de \`contracts/\` y \`${RULES_FILE}\`. No lo edites a mano: cambia los contratos o las reglas y ejecuta \`npm run figma-map\`.

Qué propiedad de Figma le toca a cada prop del código, qué regla lo decide y por qué, y cómo se llaman las capas de cada componente (las partes de anatomy del contrato, en camelCase como las props: \`icon-start\` → \`iconStart\`). Todo lo que acaba en Figma (los nombres, los tipos y los valores de las propiedades, y los nombres de las capas) va en inglés, igual que en el código.

- **Reglas:** están en \`${RULES_FILE}\`. Cada prop se queda con la primera regla que encaja. En la tabla de reglas, \`{prop}\` es el nombre de la prop.
- **Excepciones:** lo que no encaja en ninguna regla está en \`figmaExceptions\` del contrato del componente, y lo aprueba una persona.
- **Puntos al final:** una booleana que enseña u oculta un texto o un icono se llama como su prop con un punto al final (\`hint.\`, \`iconStart.\`), porque Figma no deja dos propiedades con el mismo nombre (docs/prop-map.md, «Iconos en Figma»).
- **\`state\`:** es la única propiedad que solo existe en Figma. Dibuja los estados que en el código pone el navegador.
- **Por defecto:** el valor de cada variante cuando no se elige ninguno: el del contrato, o el primero si no tiene. El de un texto o un icono sale de la historia principal de Storybook, así que aquí sale «—».
- **Orden:** las propiedades van en el orden de esta tabla, que es el de las props del contrato, y \`state\` al final. \`npm run checks\` comprueba que \`figma/components.json\` tiene las mismas, en el mismo orden.

## Reglas

| Regla | Cuándo | En Figma |
|---|---|---|
${reglas.rules
  .map((r) => {
    const figma = r.figma.length
      ? r.figma
          .map((f) => `${code(f.name)} ${code(f.type)}${f.onlyIfOptional ? ' (si es opcional)' : ''}`)
          .join(' + ')
      : 'No pasa'
    return `| ${code(r.id)} | ${cell(r.when)} | ${figma} |`
  })
  .join('\n')}
| ${code(reglas.figmaOnly.id)} | ${cell(reglas.figmaOnly.when)} | ${code(reglas.figmaOnly.property.name)} ${code(reglas.figmaOnly.property.type)} |
| ${code('exception')} | Lo dice \`figmaExceptions\` del contrato. | Lo que diga la excepción |
`

for (const c of contracts) {
  const rows = mapComponent(c)
  md += `
## ${c.name}

Contrato: \`${c.contractFile}\`.

${renderRows(c, rows)}

**Capas:** ${c.anatomy.map((a) => code(camel(a.part))).join(', ')}.
`
}

if (errors.length) {
  console.error(`npm run figma-map: ${errors.length} error(es):\n- ${errors.join('\n- ')}`)
  process.exit(1)
}

const target = join(ROOT, OUT)
if (CHECK) {
  const current = existsSync(target) ? readFileSync(target, 'utf8') : ''
  if (current !== md) {
    console.error(`${OUT} no está al día. Ejecuta npm run figma-map.`)
    process.exit(1)
  }
  console.log(`${OUT} está al día.`)
} else {
  writeFileSync(target, md)
  console.log(`Escrito ${OUT}: ${contracts.length} componentes.`)
}
