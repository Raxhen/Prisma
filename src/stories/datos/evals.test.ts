// Tests de los cálculos de la página Datos/Evals (evals.ts), según «Cómo se calcula cada
// columna» de evals/resultados.md.
import { describe, expect, it } from 'vitest'
import { formatoDolares, formatoPorcentaje, formatoTiempo, leerEncargo, resumir } from './evals'
import type { Intento } from './evals'

const intento = (cambios: Partial<Intento>): Intento => ({
  prompt: '03-cancelar-cita',
  run: 1,
  branch: 'main',
  commit: 'abc',
  checkedAgainst: 'abc',
  model: 'modelo-a',
  passed: true,
  checklistPassed: [1, 2, 3],
  durationSeconds: 100,
  costUsd: 1,
  humanReviewed: true,
  notes: '',
  ...cambios,
})

describe('resumir', () => {
  it('sin intentos: nada pasado ni revisado, y todo vacío', () => {
    const r = resumir([], 3)
    expect(r).toMatchObject({ pasados: 0, revisados: 0, aciertos: 0, tiempoMedio: null, costePorAcierto: null })
  })

  it('solo cuentan los intentos revisados por una persona', () => {
    const r = resumir([intento({ humanReviewed: false, costUsd: 9 }), intento({ costUsd: 1 })], 3)
    expect(r.pasados).toBe(2)
    expect(r.revisados).toBe(1)
    expect(r.costeMedio).toBe(1)
  })

  it('pasados pero ninguno revisado: no da medias', () => {
    const r = resumir([intento({ humanReviewed: false })], 3)
    expect(r).toMatchObject({ pasados: 1, revisados: 0, consistencia: null, puntoQueMasFalla: null })
  })

  it('medias, coste por intento que acierta y consistencia', () => {
    const r = resumir(
      [
        intento({ durationSeconds: 100, costUsd: 1 }),
        intento({ durationSeconds: 200, costUsd: 2 }),
        intento({ durationSeconds: 300, costUsd: 3, passed: false, checklistPassed: [1] }),
      ],
      3,
    )
    expect(r.aciertos).toBe(2)
    expect(r.tiempoMedio).toBe(200)
    expect(r.costeMedio).toBe(2)
    // Todo lo gastado (6 $) entre los 2 aciertos.
    expect(r.costePorAcierto).toBe(3)
    // 2 de 3 tienen el resultado que más se repite.
    expect(r.consistencia).toBeCloseTo(2 / 3)
  })

  it('si no acierta ninguno, el coste por intento que acierta es infinito', () => {
    const r = resumir([intento({ passed: false }), intento({ passed: false })], 3)
    expect(r.costePorAcierto).toBe(Infinity)
    expect(r.consistencia).toBe(1)
  })

  it('el punto que más falla, con los que empatan', () => {
    const r = resumir(
      [intento({ passed: false, checklistPassed: [2] }), intento({ passed: false, checklistPassed: [1, 2] })],
      3,
    )
    // El 3 falla en los dos, igual que nadie más; el 1 en uno; el 2 en ninguno.
    expect(r.puntoQueMasFalla).toEqual({ numero: 3, fallos: 2, empatados: [] })
    const empate = resumir([intento({ passed: false, checklistPassed: [] })], 3)
    expect(empate.puntoQueMasFalla).toEqual({ numero: 1, fallos: 1, empatados: [2, 3] })
  })

  it('si no falla ningún punto, no hay punto que más falla', () => {
    expect(resumir([intento({ checklistPassed: [1, 2, 3] })], 3).puntoQueMasFalla).toBeNull()
  })

  it('con un solo modelo no hay comparación; con varios, el más barato frente a los demás', () => {
    expect(resumir([intento({})], 3).comparacion).toBeNull()
    const r = resumir(
      [
        intento({ model: 'caro', costUsd: 2 }),
        intento({ model: 'barato', costUsd: 0.5, passed: false }),
        intento({ model: 'barato', costUsd: 0.7 }),
      ],
      3,
    )
    expect(r.comparacion?.barato).toMatchObject({ model: 'barato', revisados: 2, aciertos: 1 })
    expect(r.comparacion?.barato.costeMedio).toBeCloseTo(0.6)
    expect(r.comparacion?.otros.map((m) => m.model)).toEqual(['caro'])
  })
})

describe('leerEncargo', () => {
  it('saca el título y el texto de cada punto de la tabla del checklist', () => {
    const md = '# 03 · Cancelar una cita\n\n| # | Punto | Se comprueba contra |\n|---|---|---|\n| 1 | Avisa del choque. | [ADR](x) |\n| 2 | Sin `#e11d48`. | [P1](y) |\n'
    const { titulo, puntos } = leerEncargo(md)
    expect(titulo).toBe('03 · Cancelar una cita')
    expect(puntos.get(1)).toBe('Avisa del choque.')
    expect(puntos.get(2)).toBe('Sin `#e11d48`.')
  })
})

describe('formatos', () => {
  it('tiempo, dólares y porcentaje en español', () => {
    expect(formatoTiempo(104)).toBe('1 min 44 s')
    expect(formatoTiempo(45)).toBe('45 s')
    expect(formatoDolares(0.688)).toBe('0,69 $')
    expect(formatoDolares(Infinity)).toBe('∞')
    expect(formatoPorcentaje(0.6)).toBe('60 %')
  })
})
