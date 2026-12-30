// Tests de la lógica de las páginas Datos/Salud del DS, Accesibilidad, Figma y Preparación para IA (metricas.ts).
import { describe, expect, it } from 'vitest'
import {
  AREAS,
  REGLAS,
  cambio,
  desdeElPrimero,
  fechaCorta,
  notaAccesibilidad,
  notaComponente,
  notaRegla,
  propiedadesQueDifieren,
  serie,
  ultimaCompleta,
} from './metricas'
import type { EntradaMetricas, Regla, ReglaComponente } from './metricas'

const reglas = (fallan: Regla[] = []): Record<Regla, ReglaComponente> =>
  Object.fromEntries(REGLAS.map(({ clave }) => [clave, { ok: !fallan.includes(clave), problems: fallan.includes(clave) ? ['falla'] : [] }])) as Record<Regla, ReglaComponente>

const completa = (date: string, accesibilidad = 100): EntradaMetricas => ({
  date,
  commit: null,
  scores: { componentes: 50, accesibilidad, figma: 0, evals: 0, ia: 0 },
  trend: { checkErrors: 3, auditFindings: 10, brandTokens: 10 },
  a11y: { Button: reglas(), Badge: reglas(['contraste']) },
})
const desdeGit = (date: string, auditFindings: number): EntradaMetricas => ({
  date,
  commit: 'abc',
  source: 'git',
  trend: { checkErrors: null, auditFindings, brandTokens: null },
})

describe('ultimaCompleta', () => {
  it('sin histórico, no hay entrada', () => {
    expect(ultimaCompleta({ history: [] })).toBeNull()
  })
  it('es la más reciente con notas, y salta las calculadas desde git', () => {
    const m = { history: [desdeGit('2026-12-31', 1), completa('2026-12-30'), completa('2026-12-29')] }
    expect(ultimaCompleta(m)?.date).toBe('2026-12-30')
  })
})

describe('serie y desdeElPrimero', () => {
  const m = { history: [completa('2026-12-30'), desdeGit('2026-11-23', 94), desdeGit('2026-12-01', 52)] }
  it('ordena por fecha y deja null donde no hay dato', () => {
    expect(serie(m, (h) => h.trend?.checkErrors)).toEqual([
      { date: '2026-11-23', value: null },
      { date: '2026-12-01', value: null },
      { date: '2026-12-30', value: 3 },
    ])
  })
  it('el gráfico empieza el primer día con dato', () => {
    expect(desdeElPrimero(serie(m, (h) => h.trend?.checkErrors))).toEqual([{ date: '2026-12-30', value: 3 }])
    expect(desdeElPrimero(serie(m, (h) => h.trend?.auditFindings)).map((p) => p.value)).toEqual([94, 52, 10])
  })
  it('sin ningún dato, el gráfico queda vacío', () => {
    expect(desdeElPrimero(serie(m, () => null))).toEqual([])
  })
})

describe('cambio', () => {
  it('es la diferencia entre el primer y el último dato', () => {
    expect(cambio([{ date: 'a', value: 94 }, { date: 'b', value: null }, { date: 'c', value: 25 }])).toBe(-69)
  })
  it('con un solo dato no hay cambio', () => {
    expect(cambio([{ date: 'a', value: 3 }])).toBeNull()
  })
})

describe('notas de accesibilidad', () => {
  it('la de un componente son las reglas que cumple, de las cuatro', () => {
    expect(notaComponente(reglas())).toBe(100)
    expect(notaComponente(reglas(['teclado']))).toBe(75)
    expect(notaComponente(reglas(['contraste', 'teclado', 'nombre', 'lectura']))).toBe(0)
  })
  it('la de una regla son los componentes que la cumplen', () => {
    const a11y = { Button: reglas(), Badge: reglas(['contraste']) }
    expect(notaRegla(a11y, 'contraste')).toBe(50)
    expect(notaRegla(a11y, 'teclado')).toBe(100)
    expect(notaRegla({}, 'teclado')).toBeNull()
  })
  it('la de un día: la del área, o la de una regla; sin datos de accesibilidad, ninguna', () => {
    expect(notaAccesibilidad(completa('2026-12-30', 88))).toBe(88)
    expect(notaAccesibilidad(completa('2026-12-30'), 'contraste')).toBe(50)
    expect(notaAccesibilidad(desdeGit('2026-12-01', 52))).toBeNull()
  })
})

describe('propiedadesQueDifieren', () => {
  it('sin repetir, con la booleana de Figma (hint.) como su prop, y sin las diferencias que no son de una propiedad', () => {
    const f = {
      state: 'desfasado' as const,
      url: null,
      differences: [
        { property: 'variant', message: 'valores' },
        { property: 'variant', message: 'por defecto' },
        { property: null, message: 'orden' },
        { property: 'size', message: 'falta' },
        { property: 'hint.', message: 'falta la booleana' },
        { property: 'hint', message: 'falta el texto' },
      ],
    }
    expect(propiedadesQueDifieren(f)).toEqual(['variant', 'size', 'hint'])
  })
})

describe('explicaciones', () => {
  it('cada área y cada regla dicen cómo se calculan', () => {
    expect(AREAS.map((a) => a.clave)).toEqual(['componentes', 'accesibilidad', 'figma', 'evals', 'ia'])
    for (const x of [...AREAS, ...REGLAS]) expect(x.como.length).toBeGreaterThan(40)
  })
  it('ninguna nota se calcula con el número de componentes', () => {
    expect(AREAS.find((a) => a.clave === 'componentes')!.como).toContain('No cambia por tener más o menos componentes')
  })
})

describe('fechaCorta', () => {
  it('en español', () => {
    expect(fechaCorta('2026-12-29')).toBe('29 dic')
  })
})
