// Tests de la lógica de la página Datos/Estado de componentes (estado.ts).
import { describe, expect, it } from 'vitest'
import { formatoFecha, marca, queFalta, ultimaEntrada } from './estado'
import type { Entrada } from './estado'

const entrada = (date: string): Entrada => ({
  date,
  commit: null,
  checks: {},
  states: { draft: 0, beta: 0, stable: 0, deprecated: 0 },
  components: {},
})

describe('ultimaEntrada', () => {
  it('sin histórico, no hay entrada', () => {
    expect(ultimaEntrada({ history: [] })).toBeNull()
  })
  it('devuelve la más reciente, aunque no vaya la última', () => {
    expect(ultimaEntrada({ history: [entrada('2026-12-30'), entrada('2026-12-29')] })?.date).toBe('2026-12-30')
  })
  it('salta los días calculados desde git, que no tienen el estado de los componentes', () => {
    expect(ultimaEntrada({ history: [entrada('2026-12-29'), { date: '2026-12-30', commit: 'abc' }] })?.date).toBe('2026-12-29')
  })
})

describe('marca y queFalta', () => {
  it('un criterio que se cumple', () => {
    expect(marca({ ok: true, missing: [] })).toBe('cumple')
    expect(queFalta('Contrato', { ok: true, missing: [] })).toBe('Contrato: lo cumple.')
  })
  it('un criterio que falla dice qué falta', () => {
    const c = { ok: false, missing: ['Falta la historia Teclado.', 'Su test no pasa.'] }
    expect(marca(c)).toBe('falla')
    expect(queFalta('Historias y test', c)).toBe('Historias y test: falta. Falta la historia Teclado. Su test no pasa.')
  })
  it('el criterio de los evals no cuenta si ningún eval usa el componente', () => {
    const c = { ok: true, missing: [], counts: false }
    expect(marca(c)).toBe('no cuenta')
    expect(queFalta('Evals', c)).toContain('no cuenta')
  })
})

describe('formatoFecha', () => {
  it('en español', () => {
    expect(formatoFecha('2026-12-29')).toBe('29 de diciembre de 2026')
  })
})
