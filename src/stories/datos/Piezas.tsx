import type { ReactNode } from 'react'
import { formatoFecha } from './estado'
import type { EntradaMetricas } from './metricas'

// Piezas que repiten las páginas Datos de Storybook. No son componentes de Prisma: solo
// ordenan el texto de estas páginas con los tokens.

/** La explicación de cómo se calcula un número, siempre visible debajo de él. */
export function ComoSeCalcula({ children }: { children: ReactNode }) {
  return (
    <p className="text-caption text-text-neutral-subtle">
      <strong>Cómo se calcula:</strong> {children}
    </p>
  )
}

/** El h1 de la página, lo que enseña y de qué día son los datos. */
export function Encabezado({ titulo, entrada, children }: { titulo: string; entrada: EntradaMetricas | null; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-xs">
      <h1 className="text-heading text-text-neutral-strong">{titulo}</h1>
      <p className="text-body text-text-neutral">{children}</p>
      {entrada && (
        <p className="text-body text-text-neutral">
          Datos de <code className="font-mono">npm run checks</code> del {formatoFecha(entrada.date)}
          {entrada.commit ? (
            <>
              {' '}
              (commit <code className="font-mono">{entrada.commit.slice(0, 7)}</code>)
            </>
          ) : null}
          .
        </p>
      )}
    </div>
  )
}

export function SinDatos() {
  return (
    <p className="text-body text-text-neutral">
      Todavía no hay datos: ejecuta <code className="font-mono">npm run checks</code>.
    </p>
  )
}

/** Una casilla de tabla: ✅ o ❌, con el texto para el ratón y el lector de pantalla. */
export function Casilla({ ok, texto }: { ok: boolean; texto: string }) {
  return (
    <td className="p-space-sm text-center text-body text-text-neutral">
      <span title={texto} aria-hidden="true">
        {ok ? '✅' : '❌'}
      </span>
      <span className="sr-only">{texto}</span>
    </td>
  )
}

export const CABECERA = 'p-space-sm text-label text-text-neutral-subtle'
