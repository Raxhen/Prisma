// Cálculos de la página Datos/Evals de Storybook. Solo leen evals/resultados.json y los
// archivos de evals/prompts/, y siguen «Cómo se calcula cada columna» de evals/resultados.md.
// Solo cuentan los intentos revisados por una persona (humanReviewed: true).

export type Bloque = 'before' | 'after'

export interface Intento {
  prompt: string
  run: number
  branch: string
  commit: string
  checkedAgainst: string
  model: string
  passed: boolean
  checklistPassed: number[]
  durationSeconds: number
  costUsd: number
  humanReviewed: boolean
  notes: string
}

export interface Resultados {
  runsPerPrompt: number
  prompts: { id: string; file: string; checklistPoints: number }[]
  before: Intento[]
  after: Intento[]
}

export interface PuntoQueMasFalla {
  numero: number
  fallos: number
  /** Otros puntos con los mismos fallos. */
  empatados: number[]
}

export interface Modelo {
  model: string
  revisados: number
  aciertos: number
  costeMedio: number
}

export interface Resumen {
  pasados: number
  revisados: number
  aciertos: number
  /** En segundos. null si no hay ningún intento revisado. */
  tiempoMedio: number | null
  costeMedio: number | null
  /** Infinity si hay revisados y no acierta ninguno; null si no hay revisados. */
  costePorAcierto: number | null
  /** De 0 a 1: los intentos con el resultado que más se repite, entre los revisados. */
  consistencia: number | null
  puntoQueMasFalla: PuntoQueMasFalla | null
  /** Solo si se han usado varios modelos: el de menor coste medio y los demás. */
  comparacion: { barato: Modelo; otros: Modelo[] } | null
  modelos: string[]
}

const media = (valores: number[]) => valores.reduce((a, b) => a + b, 0) / valores.length

/** Resume los intentos de un encargo en un bloque. */
export function resumir(intentos: Intento[], puntos: number): Resumen {
  const revisados = intentos.filter((i) => i.humanReviewed)
  const aciertos = revisados.filter((i) => i.passed).length
  const modelos = [...new Set(revisados.map((i) => i.model))]
  if (revisados.length === 0) {
    return {
      pasados: intentos.length,
      revisados: 0,
      aciertos: 0,
      tiempoMedio: null,
      costeMedio: null,
      costePorAcierto: null,
      consistencia: null,
      puntoQueMasFalla: null,
      comparacion: null,
      modelos,
    }
  }
  const costeTotal = revisados.reduce((a, i) => a + i.costUsd, 0)
  return {
    pasados: intentos.length,
    revisados: revisados.length,
    aciertos,
    tiempoMedio: media(revisados.map((i) => i.durationSeconds)),
    costeMedio: costeTotal / revisados.length,
    costePorAcierto: aciertos === 0 ? Infinity : costeTotal / aciertos,
    consistencia: Math.max(aciertos, revisados.length - aciertos) / revisados.length,
    puntoQueMasFalla: peorPunto(revisados, puntos),
    comparacion: comparar(revisados),
    modelos,
  }
}

/** El punto que falla en más intentos revisados. Si empatan, el de número más bajo. */
function peorPunto(revisados: Intento[], puntos: number): PuntoQueMasFalla | null {
  const fallos = Array.from({ length: puntos }, (_, k) => ({
    numero: k + 1,
    fallos: revisados.filter((i) => !i.checklistPassed.includes(k + 1)).length,
  }))
  const maximo = Math.max(...fallos.map((f) => f.fallos))
  if (maximo === 0) return null
  const peores = fallos.filter((f) => f.fallos === maximo)
  return { numero: peores[0].numero, fallos: maximo, empatados: peores.slice(1).map((f) => f.numero) }
}

/** Si hay intentos con varios modelos, el de menor coste medio frente a los demás. */
function comparar(revisados: Intento[]): Resumen['comparacion'] {
  const porModelo = new Map<string, Intento[]>()
  for (const i of revisados) porModelo.set(i.model, [...(porModelo.get(i.model) ?? []), i])
  if (porModelo.size < 2) return null
  const modelos: Modelo[] = [...porModelo].map(([model, lista]) => ({
    model,
    revisados: lista.length,
    aciertos: lista.filter((i) => i.passed).length,
    costeMedio: media(lista.map((i) => i.costUsd)),
  }))
  modelos.sort((a, b) => a.costeMedio - b.costeMedio)
  return { barato: modelos[0], otros: modelos.slice(1) }
}

/** El título y los puntos del checklist de un archivo de evals/prompts/. */
export function leerEncargo(markdown: string) {
  const titulo = markdown.match(/^# (.+)$/m)?.[1] ?? ''
  const puntos = new Map<number, string>()
  for (const m of markdown.matchAll(/^\| (\d+) \| (.+?) \| .+ \|$/gm)) puntos.set(Number(m[1]), m[2])
  return { titulo, puntos }
}

/** «104» → «1 min 44 s». */
export function formatoTiempo(segundos: number) {
  const s = Math.round(segundos)
  const min = Math.floor(s / 60)
  return min === 0 ? `${s} s` : `${min} min ${s % 60} s`
}

/** «0.688» → «0,69 $»; Infinity → «∞». */
export function formatoDolares(usd: number) {
  if (usd === Infinity) return '∞'
  return `${usd.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`
}

/** «0.6» → «60 %». */
export const formatoPorcentaje = (fraccion: number) => `${Math.round(fraccion * 100)} %`
