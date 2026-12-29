#!/usr/bin/env node
// Check contracts (regla crítica 3 de AGENTS.md): cada componente tiene contrato.
//
// Para cada componente de src/components/:
// - tiene su contrato en contracts/ (el que dice su archivo en «file»);
// - el contrato cumple contracts/contract.schema.json: tiene los campos obligatorios, no
//   tiene ninguno que el esquema no tenga, y cada campo solo tiene los valores que acepta
//   (como general o specific en usage.scope);
// - cada prop no heredada del contrato está en el código, y cada prop propia del código
//   está en el contrato, con los mismos valores fijos (variant, size…) y el mismo valor
//   por defecto (ADR-004, criterio 1);
// - cada token del contrato existe en tokens/tokens.json, y el código usa exactamente los
//   tokens del contrato: ni uno que no esté en él, ni uno del contrato sin usar;
// - está exportado, con su tipo de props, en src/components/index.ts;
// - tiene su test de lógica al lado: src/components/<Componente>.test.tsx.
//
// Uso: node scripts/checks/contracts.mjs

import Ajv2020 from 'ajv/dist/2020.js'
import {
  fallo, readJson, exists, contracts, componentFiles, tokenPaths, exportedNames,
  codeProps, literalValues, classesOf, utilityOf, tokenClasses, variableToToken, runIfMain,
} from './lib.mjs'

/** Un error de Ajv, en palabras. */
function explain(e) {
  const where = e.instancePath ? `«${e.instancePath.slice(1).replaceAll('/', '.')}»` : 'El contrato'
  switch (e.keyword) {
    case 'required':
      return `${where === 'El contrato' ? 'Falta' : `${where}: falta`} el campo obligatorio «${e.params.missingProperty}».`
    case 'additionalProperties':
      return `${where} tiene el campo «${e.params.additionalProperty}», que el esquema no tiene.`
    case 'enum':
      return `${where} solo puede ser ${e.params.allowedValues.map((v) => `«${v}»`).join(' o ')}.`
    case 'const':
      return `${where} tiene que ser ${JSON.stringify(e.params.allowedValue)}.`
    case 'pattern':
      return `${where} no tiene la forma que pide el esquema (${e.params.pattern}).`
    case 'type':
      return `${where} tiene que ser de tipo ${e.params.type}.`
    case 'minItems':
      return `${where} tiene que tener al menos ${e.params.limit} elemento(s).`
    case 'uniqueItems':
      return `${where} tiene elementos repetidos.`
    case 'not':
      return `${where} tiene un campo que no se permite en este caso.`
    default:
      return `${where}: ${e.message}.`
  }
}

const norm = (v) => (v === null || v === undefined ? null : String(v).replace(/"/g, "'").trim())

export async function run() {
  const errors = []
  const ajv = new Ajv2020({ allErrors: true, strict: false })
  const validate = ajv.compile(readJson('contracts/contract.schema.json'))
  const tokens = tokenPaths()
  const classes = tokenClasses()
  const toToken = variableToToken()
  const exported = exportedNames()
  const all = contracts()
  const byFile = new Map(all.map((c) => [c.file, c]))

  for (const { name, file } of componentFiles()) {
    const c = byFile.get(file)
    if (!c) {
      errors.push(fallo(file, null, `No tiene contrato: falta un archivo de contracts/ con "file": "${file}".`, name))
      continue
    }
    const at = c.contractFile
    const comp = c.name ?? name

    // Esquema. Solo los errores más concretos: Ajv repite el de if/then con el de dentro.
    if (!validate(stripLocal(c))) {
      for (const e of validate.errors.filter((e) => e.keyword !== 'if')) errors.push(fallo(at, null, explain(e), comp))
    }

    // Props: contrato ↔ código.
    const { props: code, defaults, received } = codeProps(file)
    for (const p of c.props ?? []) {
      if (p.inherited) continue
      const inCode = code.get(p.name) ?? (received.has(p.name) ? { type: '', line: null } : null)
      if (!inCode) {
        errors.push(fallo(at, null, `La prop «${p.name}» del contrato no está en el código (${file}).`, comp))
        continue
      }
      const want = literalValues(p.type)
      const have = literalValues(inCode.type)
      if (want && have && [...want].sort().join('|') !== [...have].sort().join('|')) {
        errors.push(fallo(file, inCode.line, `«${p.name}» acepta ${have.join(', ')} en el código y ${want.join(', ')} en el contrato.`, comp))
      }
      const def = norm(defaults.get(p.name))
      if (def !== null && norm(p.default) !== def) {
        errors.push(fallo(file, inCode.line, `«${p.name}» vale ${def} por defecto en el código y ${p.default ?? 'nada'} en el contrato.`, comp))
      }
    }
    const inContract = new Set((c.props ?? []).map((p) => p.name))
    for (const p of code.values()) {
      if (!inContract.has(p.name)) errors.push(fallo(file, p.line, `El código tiene la prop «${p.name}», que no está en el contrato.`, comp))
    }

    // Tokens.
    const used = new Map()
    for (const { cls, line } of classesOf(file)) {
      const t = classes.get(utilityOf(cls))
      for (const v of t ? (t.variables ?? [t.variable]) : []) if (toToken.has(v) && !used.has(toToken.get(v))) used.set(toToken.get(v), line)
    }
    for (const t of c.tokens ?? []) {
      if (!tokens.has(t)) errors.push(fallo(at, null, `El token «${t}» no existe en tokens/tokens.json.`, comp))
      else if (!used.has(t)) errors.push(fallo(at, null, `El contrato tiene el token «${t}», pero el código no lo usa.`, comp))
    }
    for (const [t, line] of used) {
      if (t.startsWith('component.') && !(c.tokens ?? []).includes(t)) errors.push(fallo(file, line, `El código usa el token «${t}», que no está en el contrato.`, comp))
    }

    // Exportado y con test.
    if (!exported.has(comp)) errors.push(fallo('src/components/index.ts', null, `No exporta ${comp}.`, comp))
    if (!exported.has(`${comp}Props`)) errors.push(fallo('src/components/index.ts', null, `No exporta el tipo ${comp}Props.`, comp))
    const test = file.replace(/\.tsx$/, '.test.tsx')
    if (!exists(test)) errors.push(fallo(test, null, `Falta el test de lógica de ${comp}.`, comp))
  }

  for (const c of all) {
    if (!exists(c.file)) errors.push(fallo(c.contractFile, null, `Su archivo, ${c.file}, no existe.`, c.name))
  }

  return {
    id: 'contracts',
    ok: errors.length === 0,
    errors,
    summary: `${componentFiles().length} componentes y ${all.length} contratos revisados.`,
  }
}

/** El contrato sin lo que añade este script (contractFile). */
function stripLocal(c) {
  const { contractFile, ...rest } = c
  void contractFile
  return rest
}

await runIfMain(import.meta.url, run)
