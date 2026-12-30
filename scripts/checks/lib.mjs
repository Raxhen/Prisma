// Piezas comunes de los checks de scripts/checks/: leen el repositorio (contratos, tokens,
// componentes, pantallas…) y el código con el analizador de TypeScript, sin ejecutarlo.

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import ts from 'typescript'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const read = (file) => readFileSync(join(ROOT, file), 'utf8')
export const readJson = (file) => JSON.parse(read(file))
export const exists = (file) => existsSync(join(ROOT, file))

/** Un fallo de un check: dónde está y qué pasa. `component` si es de un componente. */
export const fallo = (file, line, message, component = null) => ({ file, line, message, component })

// ------------------------------------------------------------------ archivos

/** Los componentes de src/components/: un archivo .tsx que no es historia, test ni index. */
export function componentFiles() {
  return readdirSync(join(ROOT, 'src/components'))
    .filter((f) => f.endsWith('.tsx') && !f.includes('.stories.') && !f.includes('.test.'))
    .sort()
    .map((f) => ({ name: basename(f, '.tsx'), file: `src/components/${f}` }))
}

/** Las pantallas de src/screens/, sin sus historias. */
export function screenFiles() {
  const dir = join(ROOT, 'src/screens')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.tsx') && !f.includes('.stories.') && !f.includes('.test.'))
    .sort()
    .map((f) => ({ name: basename(f, '.tsx'), file: `src/screens/${f}` }))
}

/** Los contratos de contracts/, con el archivo de cada uno. */
export function contracts() {
  return readdirSync(join(ROOT, 'contracts'))
    .filter((f) => f.endsWith('.json') && f !== 'contract.schema.json')
    .sort()
    .map((f) => ({ ...readJson(`contracts/${f}`), contractFile: `contracts/${f}` }))
}

/** Los nombres que exporta src/components/index.ts (componentes y tipos). */
export function exportedNames() {
  const names = new Set()
  for (const m of read('src/components/index.ts').matchAll(/export (?:type )?\{([^}]+)\}/g)) {
    for (const n of m[1].split(',')) names.add(n.trim())
  }
  return names
}

// ------------------------------------------------------------------ tokens

/** Todos los tokens de tokens/tokens.json, con su ruta completa. */
export function tokenPaths() {
  const out = new Map()
  const walk = (node, path) => {
    if (node && typeof node === 'object' && '$value' in node) return out.set(path, node)
    for (const [k, v] of Object.entries(node ?? {})) {
      if (!k.startsWith('$') && v && typeof v === 'object') walk(v, path ? `${path}.${k}` : k)
    }
  }
  walk(readJson('tokens/tokens.json'), '')
  return out
}

const COLOR_UTILITIES = [
  'bg', 'text', 'border', 'border-x', 'border-y', 'border-t', 'border-r', 'border-b', 'border-l', 'border-s', 'border-e',
  'ring', 'ring-offset', 'outline', 'fill', 'stroke', 'decoration', 'divide', 'placeholder', 'caret', 'accent',
  'shadow', 'inset-shadow', 'from', 'via', 'to',
]
const SPACING_UTILITIES = [
  'p', 'px', 'py', 'pt', 'pr', 'pb', 'pl', 'ps', 'pe', 'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'ms', 'me',
  'gap', 'gap-x', 'gap-y', 'space-x', 'space-y', 'size', 'w', 'h', 'min-w', 'min-h', 'max-w', 'max-h',
  'inset', 'inset-x', 'inset-y', 'top', 'right', 'bottom', 'left', 'start', 'end', 'translate-x', 'translate-y',
  'basis', 'scroll-m', 'scroll-p', 'indent',
]
const RADIUS_UTILITIES = ['rounded', ...['t', 'r', 'b', 'l', 's', 'e', 'tl', 'tr', 'br', 'bl', 'ss', 'se', 'es', 'ee'].map((s) => `rounded-${s}`)]
const NAMESPACE_UTILITIES = {
  color: COLOR_UTILITIES,
  spacing: SPACING_UTILITIES,
  text: ['text'],
  radius: RADIUS_UTILITIES,
  shadow: ['shadow'],
  font: ['font'],
}

/**
 * Las clases que salen de un token, leídas de src/styles/theme.css (que genera npm run
 * tokens): clase → { level: 'component' | 'semantic' | 'primitive', token }.
 * Una variable del tema (--color-button-background-primary) vale con cualquier utilidad de
 * su tipo (bg-, text-, border-…); una @utility (focus-ring-button-primary), tal cual.
 */
export function tokenClasses() {
  const css = read('src/styles/theme.css')
  const out = new Map()
  const levelOf = (body) => body.match(/var\(--(component|semantic|primitive)-([a-z0-9-]+)\)/)
  // Un estilo de texto (--text-button-md) trae su alto de línea y su peso en --text-button-md--line-height…
  const extra = new Map()
  for (const m of css.matchAll(/^\s*--([a-z]+-[a-z0-9-]+?)--[a-z-]+:\s*var\(--((?:component|semantic|primitive)-[a-z0-9-]+)\);$/gm)) {
    extra.set(m[1], [...(extra.get(m[1]) ?? []), `--${m[2]}`])
  }
  for (const m of css.matchAll(/^\s*--([a-z]+)-([a-z0-9-]+?):\s*(.+);$/gm)) {
    const [, namespace, name, value] = m
    if (name.includes('--')) continue
    const level = levelOf(value)
    if (!level) continue
    const variable = `--${level[1]}-${level[2]}`
    const variables = [variable, ...(extra.get(`${namespace}-${name}`) ?? [])]
    for (const utility of NAMESPACE_UTILITIES[namespace] ?? []) {
      out.set(`${utility}-${name}`, { level: level[1], kind: namespace, variable, variables })
    }
  }
  for (const m of css.matchAll(/^@utility ([a-z0-9-]+) \{([^}]*)\}/gm)) {
    const level = levelOf(m[2])
    const variables = [...m[2].matchAll(/var\(--((?:component|semantic|primitive)-[a-z0-9-]+)\)/g)].map((v) => `--${v[1]}`)
    if (level) out.set(m[1], { level: level[1], kind: 'utility', variable: `--${level[1]}-${level[2]}`, variables: [...new Set(variables)] })
  }
  return out
}

/** Variable CSS → ruta del token: --component-button-gap → component.button.gap (según tokens.json). */
export function variableToToken() {
  const out = new Map()
  for (const path of tokenPaths().keys()) out.set(`--${path.replaceAll('.', '-')}`, path)
  return out
}

// ------------------------------------------------------------------ clases

/** Quita los modificadores (hover:, md:, [&_svg]:, group-hover:…) y el ! de una clase. */
export function utilityOf(cls) {
  let depth = 0
  let last = 0
  for (let i = 0; i < cls.length; i++) {
    if (cls[i] === '[') depth++
    else if (cls[i] === ']') depth--
    else if (cls[i] === ':' && depth === 0) last = i + 1
  }
  return cls.slice(last).replace(/^!|!$/g, '').replace(/^-/, '')
}

const PALETTE =
  /^(?:bg|text|border(?:-[xytrblse])?|ring(?:-offset)?|outline|fill|stroke|decoration|divide|placeholder|caret|accent|shadow|from|via|to)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe)-\d{2,3}|white|black)(?:\/\d+)?$/
export const isPaletteColor = (utility) => PALETTE.test(utility)
export const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/

/** La lista de clases de colocación de scripts/checks/colocacion.json. */
export function placement() {
  const json = readJson('scripts/checks/colocacion.json')
  const exact = new Map(json.classes.map((c) => [c.class, c]))
  const patterns = json.patterns.map((p) => ({ ...p, re: new RegExp(p.pattern) }))
  return {
    json,
    has: (utility) => exact.has(utility) || patterns.some((p) => p.re.test(utility)),
  }
}

// ------------------------------------------------------------------ código

const sources = new Map()
export function source(file) {
  if (!sources.has(file)) {
    sources.set(file, ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX))
  }
  return sources.get(file)
}
export const lineOf = (sf, node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1

function walk(node, visit) {
  visit(node)
  ts.forEachChild(node, (child) => walk(child, visit))
}

const isComparison = (node) =>
  ts.isBinaryExpression(node.parent) &&
  [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(node.parent.operatorToken.kind)

/** Los textos de una expresión que acaban en clases: deja fuera claves, comparaciones y condiciones. */
function classStrings(sf, expr, declarations, seen = new Set()) {
  const out = []
  const visit = (node) => {
    if (ts.isTypeNode(node)) return
    if (ts.isPropertyAssignment(node)) return visit(node.initializer)
    if (ts.isConditionalExpression(node)) {
      visit(node.whenTrue)
      return visit(node.whenFalse)
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return visit(node.right)
    if (ts.isElementAccessExpression(node)) return visit(node.expression)
    if (ts.isCallExpression(node)) return node.arguments.forEach(visit)
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (!isComparison(node)) out.push({ text: node.text, line: lineOf(sf, node) })
      return
    }
    if (ts.isTemplateExpression(node)) {
      out.push({ text: node.head.text, line: lineOf(sf, node) })
      for (const span of node.templateSpans) {
        visit(span.expression)
        out.push({ text: span.literal.text, line: lineOf(sf, span.literal) })
      }
      return
    }
    if (ts.isIdentifier(node)) {
      const decl = declarations.get(node.text)
      if (decl && !seen.has(node.text)) {
        seen.add(node.text)
        visit(decl)
      }
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(expr)
  return out
}

/** Las variables de nivel de archivo y de dentro de funciones: nombre → valor inicial. */
function variableDeclarations(sf) {
  const out = new Map()
  walk(sf, (node) => {
    if (!ts.isVariableDeclaration(node) || !node.initializer) return
    if (ts.isIdentifier(node.name)) out.set(node.name.text, node.initializer)
    // const { className: variantClass } = variants[variant]: variantClass sale de variants.
    else if (ts.isObjectBindingPattern(node.name) || ts.isArrayBindingPattern(node.name)) {
      for (const el of node.name.elements) if (el.name && ts.isIdentifier(el.name)) out.set(el.name.text, node.initializer)
    }
  })
  return out
}

/**
 * Las clases de un archivo: las de cada atributo className, siguiendo las variables que
 * usa (como variants[variant]). Cada una con su línea, el elemento en el que está y la línea
 * de ese elemento (elementLine).
 */
export function classesOf(file) {
  const sf = source(file)
  const declarations = variableDeclarations(sf)
  const out = []
  walk(sf, (node) => {
    if (!ts.isJsxAttribute(node) || node.name.getText(sf) !== 'className' || !node.initializer) return
    const element = node.parent.parent.tagName.getText(sf)
    const elementLine = lineOf(sf, node.parent.parent)
    const expr = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer
    if (!expr) return
    for (const { text, line } of classStrings(sf, expr, declarations)) {
      for (const cls of text.split(/\s+/).filter(Boolean)) out.push({ cls, line, element, elementLine })
    }
  })
  // La misma clase puede salir dos veces si dos atributos usan la misma variable.
  const seen = new Set()
  return out.filter((c) => {
    const key = `${c.cls}@${c.line}@${c.element}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Los textos del archivo en los que hay un color hex, con su línea. */
export function hexStrings(file) {
  const sf = source(file)
  const out = []
  walk(sf, (node) => {
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && HEX.test(node.text)) {
      out.push({ text: node.text.match(HEX)[0], line: lineOf(sf, node) })
    }
  })
  return out
}

/** Los nombres que el archivo importa de @/components. */
export function importedComponents(file) {
  const sf = source(file)
  const out = new Set()
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && st.moduleSpecifier.text === '@/components' && st.importClause?.namedBindings && !st.importClause.isTypeOnly) {
      for (const el of st.importClause.namedBindings.elements) if (!el.isTypeOnly) out.add(el.name.text)
    }
  }
  return out
}

/**
 * Cada vez que el archivo pinta un elemento JSX en mayúscula (un componente), con sus
 * atributos: nombre → { value (si es un texto), line }.
 */
export function jsxElements(file) {
  const sf = source(file)
  const out = []
  walk(sf, (node) => {
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return
    const name = node.tagName.getText(sf)
    const attrs = new Map()
    for (const a of node.attributes.properties) {
      if (!ts.isJsxAttribute(a)) continue
      const init = a.initializer
      let value = null
      if (init && ts.isStringLiteral(init)) value = init.text
      else if (init && ts.isJsxExpression(init) && init.expression && ts.isStringLiteral(init.expression)) value = init.expression.text
      attrs.set(a.name.getText(sf), { value, line: lineOf(sf, a), node: a })
    }
    out.push({ name, attrs, line: lineOf(sf, node) })
  })
  return out
}

/** Los valores de un tipo de lista cerrada: 'a' | 'b' → ['a', 'b']. null si no lo es. */
export function literalValues(typeText) {
  const parts = typeText.split('|').map((s) => s.trim()).filter(Boolean)
  if (parts.length < 1) return null
  const values = []
  for (const p of parts) {
    const m = p.match(/^'([^']*)'$/) ?? p.match(/^(-?\d+(?:\.\d+)?)$/)
    if (!m) return null
    values.push(m[1])
  }
  return values
}

/**
 * Las props propias que declara el código de un componente: las de sus interfaces y tipos
 * (sin las que hereda de HTML), con su tipo escrito, y los valores por defecto que pone al
 * desestructurarlas. Sigue los alias de tipo (type ButtonVariant = 'a' | 'b').
 */
export function codeProps(file) {
  const sf = source(file)
  const aliases = new Map()
  walk(sf, (node) => {
    if (ts.isTypeAliasDeclaration(node)) aliases.set(node.name.text, node.type)
  })
  const typeText = (typeNode) => {
    if (!typeNode) return ''
    if (ts.isTypeReferenceNode(typeNode) && aliases.has(typeNode.typeName.getText(sf))) {
      const target = aliases.get(typeNode.typeName.getText(sf))
      if (ts.isUnionTypeNode(target) || ts.isLiteralTypeNode(target)) return typeText(target)
    }
    return typeNode.getText(sf).replace(/\s+/g, ' ').replace(/"/g, "'")
  }
  const props = new Map()
  const addMembers = (members) => {
    for (const m of members) {
      if (!ts.isPropertySignature(m) || !m.name) continue
      const name = m.name.getText(sf).replace(/^['"]|['"]$/g, '')
      if (m.type?.kind === ts.SyntaxKind.NeverKeyword) continue
      const type = typeText(m.type)
      const known = props.get(name)
      if (!known) props.set(name, { name, type, line: lineOf(sf, m) })
      // Props que cambian según otra (como author en ConversationMessage): cada forma da una
      // parte del tipo, y se juntan todas.
      else if (!known.type.split(' | ').includes(type)) known.type = `${known.type} | ${type}`
    }
  }
  walk(sf, (node) => {
    if (ts.isInterfaceDeclaration(node) && /Props$/.test(node.name.text)) addMembers(node.members)
    if (ts.isTypeAliasDeclaration(node) && /Props$/.test(node.name.text)) {
      walk(node.type, (t) => {
        if (ts.isTypeLiteralNode(t)) addMembers(t.members)
      })
    }
  })
  const defaults = new Map()
  const received = new Set()
  walk(sf, (node) => {
    if (ts.isFunctionDeclaration(node) && node.parameters[0] && ts.isObjectBindingPattern(node.parameters[0].name)) {
      for (const el of node.parameters[0].name.elements) {
        if (el.dotDotDotToken) continue
        const key = (el.propertyName ?? el.name).getText(sf)
        received.add(key)
        if (el.initializer) defaults.set(key, el.initializer.getText(sf).replace(/"/g, "'"))
      }
    }
  })
  // props: las que declara; received: las que recibe al desestructurar, aunque vengan de HTML.
  return { props, defaults, received }
}

// ------------------------------------------------------------------ git

/** El último commit que cambió alguno de estos archivos. null si git no lo sabe. */
export function lastCommit(files) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%H', '--', ...files], { cwd: ROOT, encoding: 'utf8' }).trim()
    return out || null
  } catch {
    return null
  }
}

/** true si el repositorio tiene la historia entera (en CI hace falta fetch-depth: 0). */
export function hasFullHistory() {
  try {
    return execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: ROOT, encoding: 'utf8' }).trim() === 'false'
  } catch {
    return false
  }
}

// ------------------------------------------------------------------ resultado

/** Escribe el resultado de un check en la terminal: ✓ si pasa, o cada fallo con su archivo y su línea. */
export function report(result) {
  if (result.ok) {
    console.log(`✓ ${result.id}: ${result.summary}`)
  } else {
    console.log(`✗ ${result.id}: ${result.errors.length} fallo(s). ${result.summary}`)
    for (const e of result.errors) console.log(`  - ${e.file}${e.line ? `:${e.line}` : ''}: ${e.message}`)
  }
  for (const w of result.warnings ?? []) console.log(`  ! ${w}`)
}

/** Si el check se ejecuta solo (node scripts/checks/<check>.mjs), lo pasa y sale con error si falla. */
export async function runIfMain(metaUrl, run) {
  if (process.argv[1] && fileURLToPath(metaUrl) === process.argv[1]) {
    const result = await run({ argv: process.argv.slice(2) })
    report(result)
    process.exit(result.ok ? 0 : 1)
  }
}
