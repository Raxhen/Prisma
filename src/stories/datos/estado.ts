// Lógica de la página Datos/Estado de componentes de Storybook. Solo lee metrics/metrics.json,
// que escribe npm run checks (scripts/checks.mjs) con los criterios del ADR-004.

export type Estado = 'draft' | 'beta' | 'stable' | 'deprecated'
export type ClaveCriterio = 'contrato' | 'historias' | 'tokens' | 'accesibilidad' | 'evals'

export interface Criterio {
  ok: boolean
  missing: string[]
  /** Solo en evals: false si ningún eval usa el componente, y entonces no cuenta. */
  counts?: boolean
}

export interface EstadoComponente {
  state: Estado
  criteria: Record<ClaveCriterio, Criterio>
  figma: Criterio & { url?: string | null }
}

export interface Entrada {
  date: string
  commit: string | null
  checks: Record<string, { ok: boolean; errors: number }>
  states: Record<Estado, number>
  components: Record<string, EstadoComponente>
}

export interface Metricas {
  /** Puede haber entradas calculadas desde git, sin components: ultimaEntrada las salta. */
  history: (Entrada | (Partial<Entrada> & { date: string }))[]
}

export const CRITERIOS: { clave: ClaveCriterio; nombre: string }[] = [
  { clave: 'contrato', nombre: 'Contrato' },
  { clave: 'historias', nombre: 'Historias y test' },
  { clave: 'tokens', nombre: 'Solo tokens' },
  { clave: 'accesibilidad', nombre: 'Accesibilidad' },
  { clave: 'evals', nombre: 'Evals' },
]

/** La entrada más reciente del histórico, o null si todavía no hay ninguna. */
export function ultimaEntrada(metricas: Metricas): Entrada | null {
  // Las entradas calculadas desde git (source: «git») no tienen el estado de los componentes.
  const completas = metricas.history.filter((h): h is Entrada => Boolean(h.components && h.checks && h.states))
  if (!completas.length) return null
  return [...completas].sort((a, b) => a.date.localeCompare(b.date)).at(-1) ?? null
}

/** Cómo sale un criterio en la tabla. */
export function marca(c: Criterio): 'cumple' | 'falla' | 'no cuenta' {
  if (c.counts === false) return 'no cuenta'
  return c.ok ? 'cumple' : 'falla'
}

/** El texto de lo que falta, para el ratón y el lector de pantalla. */
export function queFalta(nombre: string, c: Criterio): string {
  if (c.counts === false) return `${nombre}: no cuenta, porque ningún eval usa el componente.`
  if (c.ok) return `${nombre}: lo cumple.`
  return `${nombre}: falta. ${c.missing.join(' ')}`
}

/** «2026-12-29» → «29 de diciembre de 2026». */
export function formatoFecha(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
