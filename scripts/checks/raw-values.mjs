#!/usr/bin/env node
// Check raw-values (regla crítica 1 de AGENTS.md): sin valores escritos a mano.
//
// - En src/components/ y src/App.tsx: ningún color hex, ningún valor en px entre corchetes
//   ni ningún color de la paleta de Tailwind.
// - En src/components/, además: cada clase sale de un token de componente
//   (src/styles/theme.css, que genera npm run tokens) o es de colocación
//   (scripts/checks/colocacion.json). Ni tokens semánticos ni valores entre corchetes.
// - En src/screens/: los componentes de Prisma no llevan estilos pisados, como
//   <Button className="bg-red-500"> o style={…}. Su className solo coloca: clases de
//   colocación o de espaciado de los tokens.
//
// Uso: node scripts/checks/raw-values.mjs

import {
  fallo, componentFiles, screenFiles, classesOf, hexStrings, utilityOf, isPaletteColor,
  tokenClasses, placement, importedComponents, jsxElements, exists, runIfMain,
} from './lib.mjs'

const PX_IN_BRACKETS = /\[[^\]]*\d(?:\.\d+)?px[^\]]*\]/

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
      if (PX_IN_BRACKETS.test(cls)) errors.push(fallo(file, line, `«${cls}» tiene un valor en px entre corchetes. Usa un token.`, name))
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

  // 3. src/screens/: componentes de Prisma con estilos pisados.
  const spacing = (u) => tokens.get(u)?.kind === 'spacing'
  for (const { file } of screenFiles()) {
    const ds = importedComponents(file)
    for (const el of jsxElements(file)) {
      if (!ds.has(el.name) || !el.attrs.has('style')) continue
      errors.push(fallo(file, el.attrs.get('style').line, `<${el.name} style={…}> pisa el estilo del componente. Si falta una variante, se pide a Prisma.`))
    }
    for (const { cls, line, element } of classesOf(file)) {
      if (!ds.has(element)) continue
      const u = utilityOf(cls)
      if (colocacion.has(u) || spacing(u)) continue
      errors.push(fallo(file, line, `<${element} className="… ${cls} …"> pisa el estilo del componente: solo se puede colocar (clases de colocación o de espaciado). Si falta una variante, se pide a Prisma.`))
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
