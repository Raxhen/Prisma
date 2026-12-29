#!/usr/bin/env node
// Check prop-map (regla crítica 2 de AGENTS.md): solo nombres del prop map.
//
// Lee los nombres prohibidos de docs/prop-map.md (la columna «Prohibido» de sus tablas de
// vocabulario y de valores de variant) y los busca en:
// - los contratos: el nombre de cada prop y los valores de su variant;
// - el código de cada componente: las props que declara y los valores de su variant;
// - el uso de los componentes de Prisma en src/components/, src/screens/ y src/App.tsx:
//   cada atributo (<Button kind="…">) y cada valor de variant (<Button variant="danger">).
// type, name y title no cuentan: son atributos de HTML (docs/prop-map.md, sección 3).
//
// Además (ADR-001, P5, y ADR-002): cada prop de cada contrato está en el mapa, en la columna
// «Correcto» del vocabulario (sección 1) o en sus atributos de HTML (sección 3, con aria-* y
// data-*). Un nombre nuevo se añade al mapa en la misma PR que lo usa, y lo aprueba una persona.
//
// Uso: node scripts/checks/prop-map.mjs

import {
  fallo, read, contracts, componentFiles, screenFiles, codeProps, literalValues,
  jsxElements, exportedNames, exists, runIfMain,
} from './lib.mjs'

const HTML_ATTRIBUTES = new Set(['type', 'name', 'title'])

/** Los nombres que el mapa permite: la columna «Correcto» del vocabulario y los atributos de HTML. */
function allowed(md) {
  const section = (heading) => md.split(/^## /m).find((s) => s.startsWith(heading)) ?? ''
  const out = new Set()
  for (const row of section('1. Vocabulario').matchAll(/^\| `([^`]+)` \|/gm)) out.add(row[1])
  for (const row of section('3. Excepciones').matchAll(/^\| ([^|]+) \|/gm)) {
    for (const m of row[1].matchAll(/`([^`]+)`/g)) out.add(m[1])
  }
  return out
}
const isWildcardAttribute = (name) => /^(aria|data)-/.test(name)

/** Las tablas «Correcto | Prohibido» de una sección de docs/prop-map.md: prohibido → correcto. */
function forbidden(md, heading) {
  const section = md.split(/^## /m).find((s) => s.startsWith(heading)) ?? ''
  const out = new Map()
  for (const row of section.matchAll(/^\| `([^`]+)` \| ([^|]+) \|/gm)) {
    for (const m of row[2].matchAll(/`([^`]+)`/g)) {
      if (!HTML_ATTRIBUTES.has(m[1])) out.set(m[1], row[1])
    }
  }
  return out
}

export async function run() {
  const md = read('docs/prop-map.md')
  const props = forbidden(md, '1. Vocabulario')
  const variants = forbidden(md, '2. Valores de `variant`')
  const errors = []
  const byFile = new Map(contracts().map((c) => [c.file, c]))
  const known = allowed(md)

  // 1. Contratos.
  for (const c of contracts()) {
    for (const p of c.props) {
      if (props.has(p.name)) errors.push(fallo(c.contractFile, null, `La prop «${p.name}» está prohibida: se llama «${props.get(p.name)}».`, c.name))
      else if (!known.has(p.name) && !isWildcardAttribute(p.name)) errors.push(fallo(c.contractFile, null, `La prop «${p.name}» no está en docs/prop-map.md. Un nombre nuevo se añade al mapa en la misma PR, y lo aprueba una persona (ADR-002).`, c.name))
      if (p.name === 'variant') {
        for (const v of literalValues(p.type) ?? []) {
          if (variants.has(v)) errors.push(fallo(c.contractFile, null, `El valor de variant «${v}» está prohibido: se llama «${variants.get(v)}».`, c.name))
        }
      }
    }
  }

  // 2. Código de los componentes.
  for (const { name, file } of componentFiles()) {
    const owner = byFile.get(file)?.name ?? name
    for (const p of codeProps(file).props.values()) {
      if (props.has(p.name)) errors.push(fallo(file, p.line, `La prop «${p.name}» está prohibida: se llama «${props.get(p.name)}».`, owner))
      if (p.name === 'variant') {
        for (const v of literalValues(p.type) ?? []) {
          if (variants.has(v)) errors.push(fallo(file, p.line, `El valor de variant «${v}» está prohibido: se llama «${variants.get(v)}».`, owner))
        }
      }
    }
  }

  // 3. Uso de los componentes de Prisma.
  const ds = exportedNames()
  const users = [...componentFiles(), ...screenFiles(), ...(exists('src/App.tsx') ? [{ file: 'src/App.tsx' }] : [])]
  for (const { file } of users) {
    for (const el of jsxElements(file)) {
      if (!ds.has(el.name)) continue
      for (const [attr, { value, line }] of el.attrs) {
        if (props.has(attr)) errors.push(fallo(file, line, `<${el.name} ${attr}=…>: la prop «${attr}» está prohibida, se llama «${props.get(attr)}».`))
        if (attr === 'variant' && value && variants.has(value)) errors.push(fallo(file, line, `<${el.name} variant="${value}">: el valor está prohibido, se llama «${variants.get(value)}».`))
      }
    }
  }

  return {
    id: 'prop-map',
    ok: errors.length === 0,
    errors,
    summary: `${props.size} nombres de prop y ${variants.size} valores de variant prohibidos, buscados en contratos, componentes y pantallas; ${known.size} nombres permitidos, comprobados en los contratos.`,
  }
}

await runIfMain(import.meta.url, run)
