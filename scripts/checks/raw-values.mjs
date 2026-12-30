#!/usr/bin/env node
// Check raw-values (regla crítica 1 de AGENTS.md): sin valores escritos a mano.
//
// - En src/components/ y src/App.tsx: ningún color hex, ningún valor en px entre corchetes
//   ni ningún color de la paleta de Tailwind.
// - En src/components/, además: cada clase sale de un token de componente
//   (src/styles/theme.css, que genera npm run tokens) o es de colocación
//   (scripts/checks/colocacion.json). Ni tokens semánticos ni valores entre corchetes.
// - En src/screens/ (ADR-001, P1 y P2): las pantallas solo colocan. Cada elemento, sea un
//   componente de Prisma o un <div>, solo lleva clases de colocación o de espaciado de los
//   tokens o de la escala de Tailwind que el ADR-001 permite en ellas (P1 y P2: p-*, m-*,
//   gap-*, w-*, h-*…), y ninguno lleva style={…}. Un componente de Prisma con otras clases tiene el
//   estilo pisado, como <Button className="bg-red-500">; un elemento de HTML con color,
//   borde, radio, sombra o texto es una pieza hecha en la pantalla, que tiene que ser un
//   componente.
// - En todos (ADR-001, P4): ninguna clase dark:. El modo oscuro lo ponen los tokens.
//
// Uso: node scripts/checks/raw-values.mjs

import {
  fallo, componentFiles, screenFiles, classesOf, hexStrings, utilityOf, isPaletteColor,
  tokenClasses, placement, importedComponents, jsxElements, exists, runIfMain,
} from './lib.mjs'

const PX_IN_BRACKETS = /\[[^\]]*\d(?:\.\d+)?px[^\]]*\]/
const DARK = /(^|:)dark:/
// ADR-001, P1 y P2: en las pantallas, los espacios y los tamaños pueden usar la escala de
// Tailwind, que sale de un único token (--spacing). En los componentes, no: usan sus tokens.
const SCREEN_SCALE = /^-?(p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|w|h|size|min-w|min-h|max-h|basis|inset|inset-x|inset-y|top|bottom|left|right|start|end)-(\d+(\.5)?|px)$/

function darkClass(file, cls, line, name) {
  return DARK.test(cls) ? fallo(file, line, `«${cls}» elige el estilo según el modo. El modo oscuro lo ponen los tokens (ADR-001, P4).`, name) : null
}

export async function run() {
  const errors = []
  const tokens = tokenClasses()
  const colocacion = placement()
  const components = componentFiles()

  // 1. src/components/ y src/App.tsx: hex, px entre corchetes y paleta.
  const files = [...components.map((c) => ({ ...c, isComponent: true })), ...(exists('src/App.tsx') ? [{ name: null, file: 'src/App.tsx' }] : [])]
  for (const { name, file, isComponent } of files) {
    for (const h of hexStrings(file)) errors.push(fallo(file, h.line, `Color hex escrito a mano: ${h.text}. Usa un token.`, name))
    for (const { cls, line } of classesOf(file)) {
      const u = utilityOf(cls)
      const dark = darkClass(file, cls, line, name)
      if (dark) errors.push(dark)
      else if (PX_IN_BRACKETS.test(cls)) errors.push(fallo(file, line, `«${cls}» tiene un valor en px entre corchetes. Usa un token.`, name))
      else if (isPaletteColor(u)) errors.push(fallo(file, line, `«${cls}» es un color de la paleta de Tailwind. Usa un token.`, name))
      else if (isComponent) {
        // 2. Solo en src/components/: cada clase sale de un token de componente o es de colocación.
        const t = tokens.get(u)
        if (t?.level === 'component' || (!t && colocacion.has(u))) continue
        if (t) errors.push(fallo(file, line, `«${cls}» sale de un token ${t.level === 'semantic' ? 'semántico' : 'primitivo'} (${t.variable}). Un componente solo usa sus tokens de componente.`, name))
        else if (u.includes('[')) errors.push(fallo(file, line, `«${cls}» tiene un valor entre corchetes. Usa un token de componente.`, name))
        else errors.push(fallo(file, line, `«${cls}» no sale de un token de componente ni está en scripts/checks/colocacion.json.`, name))
      }
    }
  }

  // 3. src/screens/: cada elemento solo coloca.
  const spacing = (u) => tokens.get(u)?.kind === 'spacing'
  for (const { file } of screenFiles()) {
    const ds = importedComponents(file)
    for (const h of hexStrings(file)) errors.push(fallo(file, h.line, `Color hex escrito a mano: ${h.text}. Una pantalla solo coloca componentes.`))
    for (const el of jsxElements(file)) {
      if (!el.attrs.has('style')) continue
      const line = el.attrs.get('style').line
      if (ds.has(el.name)) errors.push(fallo(file, line, `<${el.name} style={…}> pisa el estilo del componente. Si falta una variante, se pide a Prisma.`))
      else errors.push(fallo(file, line, `<${el.name} style={…}>: una pantalla no da estilos. Si hace falta una pieza, se crea como componente.`))
    }
    for (const { cls, line, element } of classesOf(file)) {
      const dark = darkClass(file, cls, line)
      if (dark) {
        errors.push(dark)
        continue
      }
      const u = utilityOf(cls)
      if (colocacion.has(u) || spacing(u) || SCREEN_SCALE.test(u)) continue
      if (ds.has(element)) errors.push(fallo(file, line, `<${element} className="… ${cls} …"> pisa el estilo del componente: solo se puede colocar (clases de colocación o de espaciado). Si falta una variante, se pide a Prisma.`))
      else errors.push(fallo(file, line, `<${element} className="… ${cls} …">: una pantalla solo coloca (clases de colocación o de espaciado). Lo que tiene color, borde, radio, sombra o texto propio es un componente: si falta, se crea primero (ADR-001, P2).`))
    }
  }

  return {
    id: 'raw-values',
    ok: errors.length === 0,
    errors,
    summary: `${components.length} componentes, src/App.tsx y ${screenFiles().length} pantalla(s) revisados.`,
  }
}

await runIfMain(import.meta.url, run)
