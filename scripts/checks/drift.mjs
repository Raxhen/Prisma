#!/usr/bin/env node
// Check drift (regla crítica 5 de AGENTS.md y ADR-003): tokens y Figma sin diferencias.
//
// - Tokens: cada token de tokens/tokens.json (menos los breakpoints y las sombras) tiene su
//   variable en figma/variables.json, con el mismo nombre (la ruta sin el nivel, con /),
//   y su commit es el último que cambió tokens/tokens.json. Lo que Figma no puede guardar
//   está en «limitations» y no cuenta.
// - Componentes: cada componente de figma/components.json tiene su clave de Figma (key),
//   su contrato y su archivo, y las propiedades que guardó components-to-figma (nombre,
//   tipo, valores, valor por defecto y orden) son las de docs/figma-map.md.
//
// Uso: node scripts/checks/drift.mjs

import { fallo, read, readJson, exists, tokenPaths, lastCommit, hasFullHistory, contracts, runIfMain } from './lib.mjs'

const skip = (path) => /^(primitive|semantic|component)\.(breakpoint|shadow)\.|\.shadow\./.test(path)
const figmaName = (path) => path.split('.').slice(1).join('/')
const short = (sha) => (sha ? sha.slice(0, 7) : '—')

/** Las propiedades de Figma de cada componente, leídas de docs/figma-map.md, en orden. */
export function figmaMap() {
  const out = new Map()
  for (const section of read('docs/figma-map.md').split(/^## /m).slice(1)) {
    const name = section.split('\n')[0].trim()
    if (!section.includes('Contrato: `contracts/')) continue
    const props = []
    for (const row of section.matchAll(/^\| (.+) \|$/gm)) {
      const cells = row[1].split(/ \| /)
      if (cells.length < 7 || cells[0] === 'Prop' || cells[0].startsWith('---')) continue
      const split = (c) => c.split('<br>').map((s) => s.trim())
      const [names, types, values, defaults] = [split(cells[1]), split(cells[2]), split(cells[3]), split(cells[4])]
      names.forEach((n, i) => {
        if (n === '—') return
        const strip = (s) => s.replace(/^`|`$/g, '')
        const prop = { name: strip(n), type: strip(types[i]) }
        if (values[i] && values[i] !== '—') prop.values = values[i].split(', ').map(strip)
        if (defaults[i] && defaults[i] !== '—') prop.default = strip(defaults[i])
        props.push(prop)
      })
    }
    out.set(name, props)
  }
  return out
}

const show = (p) => `${p.name} (${p.type}${p.values ? `: ${p.values.join(', ')}` : ''}${p.default !== undefined ? `; por defecto ${p.default}` : ''})`

/**
 * Compara las propiedades de Figma de un componente con las del mapa. Devuelve los fallos:
 * cada uno con la propiedad a la que se refiere (property, null si es el orden) y el fallo
 * en palabras (message).
 */
export function compareComponent(saved, expected) {
  const problems = []
  const add = (property, message) => problems.push({ property, message })
  const savedNames = saved.map((p) => p.name)
  const expectedNames = expected.map((p) => p.name)
  for (const p of expected) if (!savedNames.includes(p.name)) add(p.name, `Falta en Figma la propiedad ${show(p)}.`)
  for (const p of saved) if (!expectedNames.includes(p.name)) add(p.name, `Figma tiene la propiedad «${p.name}», que no está en docs/figma-map.md.`)
  for (const want of expected) {
    const have = saved.find((p) => p.name === want.name)
    if (!have) continue
    if (have.type !== want.type) add(want.name, `«${want.name}» es ${have.type} en Figma y ${want.type} en el mapa.`)
    if (want.values && (have.values ?? []).join('|') !== want.values.join('|')) {
      add(want.name, `«${want.name}» tiene los valores ${(have.values ?? []).join(', ') || 'ninguno'} en Figma y ${want.values.join(', ')} en el mapa.`)
    }
    if (want.default !== undefined && String(have.default) !== want.default) {
      add(want.name, `«${want.name}» vale ${have.default} por defecto en Figma y ${want.default} en el mapa.`)
    }
  }
  const common = expectedNames.filter((n) => savedNames.includes(n))
  if (common.join('|') !== savedNames.filter((n) => expectedNames.includes(n)).join('|')) {
    add(null, `Las propiedades no van en el mismo orden. En el mapa: ${expectedNames.join(', ')}. En Figma: ${savedNames.join(', ')}.`)
  }
  return problems
}

export async function run() {
  const errors = []
  const warnings = []

  // 1. Tokens ↔ figma/variables.json.
  const vars = readJson('figma/variables.json')
  const byToken = new Map(vars.variables.map((v) => [v.token, v]))
  const tokens = [...tokenPaths().keys()].filter((p) => !skip(p))
  for (const path of tokens) {
    const v = byToken.get(path)
    if (!v) errors.push(fallo('figma/variables.json', null, `Falta la variable del token «${path}». Pasa la skill tokens-to-figma.`))
    else if (v.name !== figmaName(path)) errors.push(fallo('figma/variables.json', null, `El token «${path}» se llama «${v.name}» en Figma, y tendría que llamarse «${figmaName(path)}».`))
  }
  const all = new Set(tokenPaths().keys())
  for (const v of vars.variables) {
    if (!all.has(v.token)) errors.push(fallo('figma/variables.json', null, `Figma tiene la variable «${v.name}» del token «${v.token}», que ya no existe en tokens/tokens.json.`))
  }
  const last = lastCommit(['tokens/tokens.json'])
  if (last && vars.commit !== last) {
    const message = `Figma tiene los tokens del commit ${short(vars.commit)}, pero tokens/tokens.json cambió después, en ${short(last)}. Pasa la skill tokens-to-figma.`
    // Sin la historia entera, git puede no ver el commit de verdad: solo se avisa.
    if (hasFullHistory()) errors.push(fallo('figma/variables.json', null, message))
    else warnings.push(`${message} (Sin la historia entera de git no se puede asegurar; en CI hace falta fetch-depth: 0.)`)
  }

  // 2. Componentes ↔ figma/components.json.
  const map = figmaMap()
  const byName = new Map(contracts().map((c) => [c.name, c]))
  const saved = exists('figma/components.json') ? readJson('figma/components.json').components : []
  const keys = new Set()
  for (const comp of saved) {
    const at = 'figma/components.json'
    if (!comp.key) errors.push(fallo(at, null, `${comp.name} no tiene su clave de Figma (key).`, comp.name))
    else if (keys.has(comp.key)) errors.push(fallo(at, null, `La clave de ${comp.name} (${comp.key}) está repetida.`, comp.name))
    keys.add(comp.key)
    const contract = byName.get(comp.name)
    if (!contract || contract.contractFile !== comp.contract) {
      errors.push(fallo(at, null, `${comp.name} apunta a ${comp.contract}, que no es su contrato.`, comp.name))
      continue
    }
    if (!exists(comp.file)) errors.push(fallo(at, null, `El archivo de ${comp.name}, ${comp.file}, no existe.`, comp.name))
    for (const problem of compareComponent(comp.properties, map.get(comp.name) ?? [])) {
      errors.push({ ...fallo(at, null, `${comp.name}: ${problem.message}`, comp.name), property: problem.property })
    }
  }

  return {
    id: 'drift',
    ok: errors.length === 0,
    errors,
    warnings,
    summary: `${tokens.length} tokens y ${saved.length} componente(s) de Figma revisados.`,
  }
}

await runIfMain(import.meta.url, run)
