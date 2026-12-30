// Lógica de las páginas Datos de Storybook: Salud del DS, Accesibilidad, Figma y Preparación
// para IA. Solo leen metrics/metrics.json, que escribe npm run checks (scripts/checks.mjs) con
// las funciones de scripts/checks/metricas.mjs. Las explicaciones de este archivo repiten
// cómo calcula cada número ese script: si cambia el cálculo, cambia también su explicación.

import type { EstadoComponente } from './estado'

export type Area = 'componentes' | 'accesibilidad' | 'figma' | 'evals' | 'ia'
export type Regla = 'contraste' | 'teclado' | 'nombre' | 'lectura'
export type EstadoFigma = 'alineado' | 'desfasado' | 'sin pasar'

export interface ReglaComponente {
  ok: boolean
  problems: string[]
}

export interface FigmaComponente {
  state: EstadoFigma
  url: string | null
  differences: { property: string | null; message: string }[]
}

export interface Condicion {
  id: string
  name: string
  ok: boolean
  problems: string[]
}

export interface UsoEncargo {
  id: string
  expected: number
  before: { reviewed: number; passed: number }
  after: { reviewed: number; passed: number }
}

export interface Tendencia {
  /** null en los días calculados desde git: los checks no se pueden volver a pasar. */
  checkErrors: number | null
  auditFindings: number
  /** null si ese día los componentes todavía no usaban tokens. */
  brandTokens: number | null
}

export interface EntradaMetricas {
  date: string
  commit: string | null
  /** «git» si el día no se pasó npm run checks y se ha calculado desde git. */
  source?: 'git'
  checks?: Record<string, { ok: boolean; errors: number }>
  components?: Record<string, EstadoComponente>
  scores?: Record<Area, number | null>
  trend?: Tendencia
  audit?: { total: number; presentes: string[] }
  brand?: { count: number; brandSteps: number; used: string[]; copies: string[] } | null
  a11y?: Record<string, Record<Regla, ReglaComponente>>
  figma?: { variables: { ok: boolean; problems: string[] }; components: Record<string, FigmaComponente> }
  ai?: { readable: Condicion[]; usage: { expected: number; reviewed: number; passed: number; prompts: UsoEncargo[] } }
}

export interface HistoricoMetricas {
  history: EntradaMetricas[]
}

export interface Punto {
  date: string
  value: number | null
}

// ------------------------------------------------------------------ nombres y explicaciones

export const AREAS: { clave: Area; nombre: string; como: string }[] = [
  {
    clave: 'componentes',
    nombre: 'Estado de componentes',
    como: 'Para cada componente, la parte que cumple de los criterios del ADR-004 que le cuentan (contrato, historias y test, solo tokens, accesibilidad y evals, si algún eval lo usa) y de Figma. La nota es la media de todos los componentes. No cambia por tener más o menos componentes: solo por lo completos que están.',
  },
  {
    clave: 'accesibilidad',
    nombre: 'Accesibilidad',
    como: 'De cada componente y cada una de las cuatro reglas de docs/accesibilidad.md, la parte de casillas que se cumplen. Se mira en todas sus historias de Storybook, en modo claro y oscuro.',
  },
  {
    clave: 'figma',
    nombre: 'Figma',
    como: 'Los componentes alineados con Figma, de todos los componentes, contando las variables de los tokens como una pieza más. Un componente desfasado o sin pasar no suma.',
  },
  {
    clave: 'evals',
    nombre: 'Evals',
    como: 'Los intentos desde main que aciertan, de todos los que tocan: cada encargo de evals/prompts/ tiene que pasarse 5 veces. Un intento que falta o que no ha revisado una persona cuenta como no acertado.',
  },
  {
    clave: 'ia',
    nombre: 'Preparación para IA',
    como: 'La media de dos mitades: si un agente puede leer el DS (las condiciones que se cumplen, de las cuatro: AGENTS.md, contratos, prop map y skills) y si lo usa bien (la nota de Evals).',
  },
]

export const REGLAS: { clave: Regla; nombre: string; como: string }[] = [
  {
    clave: 'contraste',
    nombre: 'Contraste',
    como: 'Ninguna pareja de npm run contrast que use sus tokens (o un token semántico, que usan todos) falla, y el complemento de accesibilidad (axe) no marca color-contrast en sus historias.',
  },
  {
    clave: 'teclado',
    nombre: 'Teclado',
    como: 'Tiene la historia Teclado, su prueba pasa en los dos modos y axe no marca ninguna regla de teclado (como scrollable-region-focusable o nested-interactive).',
  },
  {
    clave: 'nombre',
    nombre: 'Nombre accesible',
    como: 'axe no marca ninguna regla de nombre accesible en sus historias (button-name, label, aria-*-name…).',
  },
  {
    clave: 'lectura',
    nombre: 'Lector de pantalla',
    como: 'axe no marca ninguna otra regla: el orden de los encabezados, las listas, los atributos aria, el texto alternativo de las imágenes…',
  },
]

export const ESTADOS_FIGMA: { clave: EstadoFigma; como: string }[] = [
  { clave: 'alineado', como: 'Está en figma/components.json y sus propiedades coinciden con docs/figma-map.md. Su código, su contrato y su historia no han cambiado desde que se pasó.' },
  { clave: 'desfasado', como: 'Está en Figma, pero alguna propiedad no coincide con docs/figma-map.md, o su código, su contrato o su historia cambiaron después de pasarlo.' },
  { clave: 'sin pasar', como: 'No está en figma/components.json: falta pasar la skill components-to-figma.' },
]

export const TENDENCIAS = {
  checkErrors:
    'La suma de los fallos de los cinco checks de npm run checks (raw-values, prop-map, contracts, accesibilidad y drift) ese día. Tiene que bajar hasta cero. Solo hay datos desde que existe npm run checks.',
  auditFindings:
    'Los hallazgos de docs/audit.md (secciones 3, 4 y 5) que siguen en el código. Cada hallazgo tiene en scripts/checks/auditoria.json el archivo y el texto que lo delata: sigue si el texto sigue ahí. Los días sin npm run checks se calculan con el código de ese día, desde git. Tiene que bajar hasta cero.',
  brandTokens:
    'Los tokens que hay que tocar para cambiar el color de marca: los tonos de primitive.color.brand que usa algún token, en modo claro u oscuro, más cualquier otro token con un color escrito igual que uno de ellos. Debería ser uno: un solo color de partida, del que se calculan los demás tonos. Sin dato los días en que los componentes no usaban tokens.',
} as const

// ------------------------------------------------------------------ cálculos

const porFecha = (a: EntradaMetricas, b: EntradaMetricas) => a.date.localeCompare(b.date)

/** La entrada más reciente con datos de npm run checks (no las calculadas desde git). */
export function ultimaCompleta(m: HistoricoMetricas): EntradaMetricas | null {
  return [...m.history].filter((h) => h.scores).sort(porFecha).at(-1) ?? null
}

/** Un valor por fecha, en orden, con null donde ese día no hay dato. */
export function serie(m: HistoricoMetricas, valor: (h: EntradaMetricas) => number | null | undefined): Punto[] {
  return [...m.history].sort(porFecha).map((h) => ({ date: h.date, value: valor(h) ?? null }))
}

/** Quita los días sin dato del principio: el gráfico empieza el primer día que se midió. */
export function desdeElPrimero(puntos: Punto[]): Punto[] {
  const primero = puntos.findIndex((p) => p.value !== null)
  return primero === -1 ? [] : puntos.slice(primero)
}

/** La nota de un componente en accesibilidad: las reglas que cumple, de las cuatro. */
export function notaComponente(reglas: Record<Regla, ReglaComponente>): number {
  const valores = REGLAS.map(({ clave }) => reglas[clave])
  return Math.round((100 * valores.filter((r) => r.ok).length) / valores.length)
}

/** La nota de una regla: los componentes que la cumplen, de todos. null si no hay componentes. */
export function notaRegla(a11y: Record<string, Record<Regla, ReglaComponente>>, regla: Regla): number | null {
  const todos = Object.values(a11y)
  if (!todos.length) return null
  return Math.round((100 * todos.filter((r) => r[regla].ok).length) / todos.length)
}

/** La nota de accesibilidad de un día, para una regla o para todas (la del área). */
export function notaAccesibilidad(h: EntradaMetricas, regla?: Regla): number | null {
  if (!h.a11y) return null
  if (regla) return notaRegla(h.a11y, regla)
  return h.scores?.accesibilidad ?? null
}

/** Cuánto ha cambiado una serie entre su primer y su último dato. null si tiene menos de dos. */
export function cambio(puntos: Punto[]): number | null {
  const con = puntos.filter((p) => p.value !== null)
  if (con.length < 2) return null
  return (con.at(-1)!.value as number) - (con[0].value as number)
}

/**
 * Las propiedades en las que difiere un componente de Figma, sin repetir. En Figma, una prop
 * de texto opcional son dos propiedades: la de texto y su booleana para ocultarla, que
 * acaba en punto (hint y hint.). Aquí cuentan como una sola, la prop del contrato.
 */
export function propiedadesQueDifieren(f: FigmaComponente): string[] {
  return [...new Set(f.differences.map((d) => d.property?.replace(/\.$/, '')).filter((p): p is string => Boolean(p)))]
}

/** «2026-12-29» → «29 dic.». */
export function fechaCorta(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}
