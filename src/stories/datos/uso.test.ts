// Tests de los cálculos de la página Datos/Uso (uso.ts).
import { describe, expect, it } from 'vitest'
import { deGravedad, friccion, porcentajeTotal, sinUsar, ultimaAuditoria, vecesPieza } from './uso'
import type { Auditoria, Hallazgo, UsoComponente } from './uso'

const hallazgo = (cambios: Partial<Hallazgo>): Hallazgo => ({
  id: 'X1',
  category: 'reglas',
  location: 'src/screens/a.tsx:1',
  severity: 'aviso',
  component: 'Button',
  summary: '',
  fix: '',
  friction: 'API confusa',
  ...cambios,
})

describe('ultimaAuditoria', () => {
  it('sin auditorías, null', () => {
    expect(ultimaAuditoria({})).toBeNull()
    expect(ultimaAuditoria({ audits: [] })).toBeNull()
  })

  it('da la de fecha más reciente, aunque no sea la última de la lista', () => {
    const a = (date: string) => ({ date }) as Auditoria
    expect(ultimaAuditoria({ audits: [a('2026-12-30'), a('2026-12-01')] })?.date).toBe('2026-12-30')
  })
})

describe('vecesPieza', () => {
  it('suma las pantallas, los componentes y las otras páginas', () => {
    expect(
      vecesPieza({
        screens: [{ file: 'a', count: 3 }],
        inside: [{ component: 'Dialog', count: 1 }],
        pages: [{ file: 'p', count: 2 }],
      }),
    ).toBe(6)
  })
})

describe('sinUsar', () => {
  const usage: Record<string, UsoComponente> = {
    Card: {
      scope: 'general',
      unused: false,
      pieces: {
        Card: { screens: [{ file: 'a', count: 1 }], inside: [], pages: [] },
        CardFooter: { screens: [], inside: [], pages: [{ file: 'p', count: 2 }] },
      },
    },
    Toast: { scope: 'general', unused: true, pieces: { Toast: { screens: [], inside: [], pages: [] } } },
    Fecha: { scope: 'specific', unused: true, pieces: { Fecha: { screens: [], inside: [], pages: [] } } },
  }

  it('el componente, por su unused; una pieza, si no está en ninguna pantalla', () => {
    expect(sinUsar(usage)).toEqual([
      { componente: 'Card', pieza: 'CardFooter', scope: 'general' },
      { componente: 'Toast', pieza: 'Toast', scope: 'general' },
      { componente: 'Fecha', pieza: 'Fecha', scope: 'specific' },
    ])
  })

  it('un componente que solo llega a una pantalla dentro de otro no está sin usar', () => {
    const u = { Button: { scope: 'general', unused: false, pieces: { Button: { screens: [], inside: [{ component: 'Dialog', count: 1 }], pages: [] } } } } as Record<string, UsoComponente>
    expect(sinUsar(u)).toEqual([])
  })
})

describe('friccion', () => {
  it('sin los de info, agrupa por componente y ordena de más a menos', () => {
    const f = friccion([
      hallazgo({ id: 'A', component: 'Card' }),
      hallazgo({ id: 'B', component: null }),
      hallazgo({ id: 'C', component: null }),
      hallazgo({ id: 'D', component: 'Card', severity: 'info', friction: null }),
      hallazgo({ id: 'E', component: 'Badge' }),
    ])
    expect(f.map((g) => [g.componente, g.hallazgos.map((h) => h.id)])).toEqual([
      ['Sin componente', ['B', 'C']],
      ['Badge', ['E']],
      ['Card', ['A']],
    ])
  })
})

describe('deGravedad', () => {
  it('solo los de esa gravedad, en su orden', () => {
    const items = [hallazgo({ id: 'A', severity: 'critico' }), hallazgo({ id: 'B' }), hallazgo({ id: 'C', severity: 'critico' })]
    expect(deGravedad(items, 'critico').map((h) => h.id)).toEqual(['A', 'C'])
  })
})

describe('porcentajeTotal', () => {
  it('los de Prisma entre los de Prisma más los hechos a mano; la estructura no cuenta', () => {
    expect(
      porcentajeTotal({
        a: { percent: 33, prisma: 6, handmade: 12, structure: 10 },
        b: { percent: 100, prisma: 4, handmade: 0, structure: 50 },
      }),
    ).toBe(45)
  })

  it('sin elementos, null', () => {
    expect(porcentajeTotal({})).toBeNull()
  })
})
