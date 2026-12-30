import { fechaCorta } from './metricas'
import type { Punto } from './metricas'

// Gráfico de línea de las páginas Datos: una sola serie, de un solo color, con los tokens de
// Prisma. No es un componente de Prisma (vive solo en estas páginas de Storybook): si la app
// necesita un gráfico, se crea como componente, con su contrato y sus tokens.

export interface GraficoProps {
  /** Qué mide, para el lector de pantalla y para la tabla. */
  titulo: string
  puntos: Punto[]
  /** El valor más alto del eje. Por defecto, el par que llega al mayor de los puntos (como mínimo 2). */
  maximo?: number
  /** Lo que va detrás de cada valor, como « %». */
  unidad?: string
}

const ANCHO = 320
const ALTO = 140
const IZQUIERDA = 32
const DERECHA = 44
const ARRIBA = 12
const ABAJO = 24
/** Con más días, solo se ve el punto del último; los demás enseñan su valor con el ratón. */
const MAX_PUNTOS = 8

/** Los tramos de la línea: se corta donde un día no tiene dato. */
function tramos(xy: ({ x: number; y: number } | null)[]) {
  const out: { x: number; y: number }[][] = [[]]
  for (const p of xy) {
    if (p) out.at(-1)!.push(p)
    else if (out.at(-1)!.length) out.push([])
  }
  return out.filter((t) => t.length > 1)
}

export function Grafico({ titulo, puntos, maximo, unidad = '' }: GraficoProps) {
  const con = puntos.filter((p) => p.value !== null)
  if (!con.length) return <p className="text-body text-text-neutral-subtle">Todavía no hay datos.</p>
  // Sin máximo, el eje llega a un número par: así las tres líneas de referencia son enteros.
  const max = maximo ?? Math.max(2, Math.ceil(Math.max(...con.map((p) => p.value as number)) / 2) * 2)
  const ancho = ANCHO - IZQUIERDA - DERECHA
  const alto = ALTO - ARRIBA - ABAJO
  const x = (i: number) => IZQUIERDA + (puntos.length === 1 ? ancho / 2 : (ancho * i) / (puntos.length - 1))
  const y = (v: number) => ARRIBA + alto - (alto * v) / max
  const xy = puntos.map((p, i) => (p.value === null ? null : { x: x(i), y: y(p.value) }))
  const ultimo = [...puntos.keys()].filter((i) => puntos[i].value !== null).at(-1)!
  const texto = (p: Punto) => `${p.value}${unidad}`
  const resumen =
    con.length === 1
      ? `${titulo}: ${texto(con[0])} el ${fechaCorta(con[0].date)}. Solo hay un día con datos.`
      : `${titulo}: de ${texto(con[0])} el ${fechaCorta(con[0].date)} a ${texto(con.at(-1)!)} el ${fechaCorta(con.at(-1)!.date)}.`
  return (
    <div className="flex flex-col gap-space-xs">
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} width={ANCHO} height={ALTO} className="h-auto max-w-full" role="img" aria-label={resumen}>
        {[0, max / 2, max].map((v) => (
          <g key={v}>
            <line x1={IZQUIERDA} x2={ANCHO - DERECHA} y1={y(v)} y2={y(v)} className="stroke-border-neutral" strokeWidth={1} />
            <text x={IZQUIERDA - 6} y={y(v)} textAnchor="end" dominantBaseline="middle" className="fill-text-neutral-subtle text-caption">
              {Math.round(v * 10) / 10}
            </text>
          </g>
        ))}
        {tramos(xy).map((t, k) => (
          <polyline
            key={k}
            points={t.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            className="stroke-icon-primary"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {puntos.map((p, i) =>
          p.value === null ? null : (
            <g key={p.date}>
              <title>{`${fechaCorta(p.date)}: ${texto(p)}`}</title>
              <circle cx={x(i)} cy={y(p.value)} r={10} fill="transparent" />
              {(con.length <= MAX_PUNTOS || i === ultimo) && (
                <circle cx={x(i)} cy={y(p.value)} r={4} className="fill-icon-primary stroke-card-background-outlined" strokeWidth={2} />
              )}
            </g>
          ),
        )}
        <text x={x(ultimo) + 8} y={y(puntos[ultimo].value as number)} dominantBaseline="middle" className="fill-text-neutral-strong text-label">
          {texto(puntos[ultimo])}
        </text>
        <text x={x(0)} y={ALTO - 6} textAnchor={puntos.length === 1 ? 'middle' : 'start'} className="fill-text-neutral-subtle text-caption">
          {fechaCorta(puntos[0].date)}
        </text>
        {puntos.length > 1 && (
          <text x={x(puntos.length - 1)} y={ALTO - 6} textAnchor="end" className="fill-text-neutral-subtle text-caption">
            {fechaCorta(puntos.at(-1)!.date)}
          </text>
        )}
      </svg>
      <details className="text-body text-text-neutral">
        <summary className="w-fit cursor-pointer rounded-radius-sm text-label text-text-neutral-strong outline-none focus-visible:focus-ring-primary">
          Ver los datos
        </summary>
        <table className="mt-space-xs w-full">
          <caption className="sr-only">{titulo}, por fecha</caption>
          <thead>
            <tr>
              <th scope="col" className="p-space-2xs text-left text-label text-text-neutral-subtle">
                Fecha
              </th>
              <th scope="col" className="p-space-2xs text-right text-label text-text-neutral-subtle">
                Valor
              </th>
            </tr>
          </thead>
          <tbody>
            {puntos.map((p) => (
              <tr key={p.date} className="even:bg-background-neutral-subtle">
                <th scope="row" className="p-space-2xs text-left text-body text-text-neutral">
                  {fechaCorta(p.date)}
                </th>
                <td className="p-space-2xs text-right text-body text-text-neutral">{p.value === null ? 'sin dato' : texto(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
