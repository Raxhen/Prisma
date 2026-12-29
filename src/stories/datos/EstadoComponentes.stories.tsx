import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Badge, Card, CardHeader } from '@/components'
import type { BadgeProps } from '@/components'
import metricasJson from '../../../metrics/metrics.json'
import { CRITERIOS, formatoFecha, marca, queFalta, ultimaEntrada } from './estado'
import type { Criterio, Estado, Metricas } from './estado'

// Esta página solo lee metrics/metrics.json, que escribe npm run checks con los criterios
// del ADR-004 (docs/adr/004-estado-de-componentes.md). No copies aquí ningún estado.
const entrada = ultimaEntrada(metricasJson as Metricas)

const VARIANTE: Record<Estado, NonNullable<BadgeProps['variant']>> = {
  stable: 'success',
  beta: 'info',
  draft: 'warning',
  deprecated: 'neutral',
}
const SIMBOLO = { cumple: '✅', falla: '❌', 'no cuenta': '—' } as const

/** Una casilla: ✅, ❌ o —. Al pasar el ratón dice qué falta; el lector de pantalla lo lee siempre. */
function Casilla({ nombre, criterio }: { nombre: string; criterio: Criterio }) {
  const texto = queFalta(nombre, criterio)
  return (
    <td className="p-space-sm text-center text-body text-text-neutral">
      <span title={texto} aria-hidden="true">
        {SIMBOLO[marca(criterio)]}
      </span>
      <span className="sr-only">{texto}</span>
    </td>
  )
}

const cabecera = 'p-space-sm text-label text-text-neutral-subtle'

function EstadoDeComponentes() {
  if (!entrada) {
    return (
      <p className="text-body text-text-neutral">
        Todavía no hay datos: ejecuta <code className="font-mono">npm run checks</code>.
      </p>
    )
  }
  const componentes = Object.entries(entrada.components).sort(([a], [b]) => a.localeCompare(b))
  const conFaltas = componentes.filter(
    ([, c]) => CRITERIOS.some(({ clave }) => marca(c.criteria[clave]) === 'falla') || !c.figma.ok,
  )
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral-strong">Estado de componentes</h1>
        <p className="text-body text-text-neutral">
          El estado de cada componente se calcula con los cinco criterios del ADR-004 y con Figma, nunca se escribe a
          mano. Datos de <code className="font-mono">npm run checks</code> del {formatoFecha(entrada.date)}
          {entrada.commit ? (
            <>
              {' '}
              (commit <code className="font-mono">{entrada.commit.slice(0, 7)}</code>)
            </>
          ) : null}
          .
        </p>
        <p className="text-body text-text-neutral">
          <strong>draft</strong>: falla algún criterio. <strong>beta</strong>: cumple los cinco.{' '}
          <strong>stable</strong>: es beta y además está en Figma, igual que en el código. Pasa el ratón por una casilla
          para ver qué falta.
        </p>
      </div>

      <table className="w-full table-fixed">
        <caption className="sr-only">Estado de cada componente y si cumple cada criterio</caption>
        <thead>
          <tr>
            <th scope="col" className={`${cabecera} text-left`}>
              Componente
            </th>
            <th scope="col" className={`${cabecera} text-left`}>
              Estado
            </th>
            {CRITERIOS.map(({ clave, nombre }, k) => (
              <th key={clave} scope="col" className={`${cabecera} text-center`}>
                {k + 1} · {nombre}
              </th>
            ))}
            <th scope="col" className={`${cabecera} text-center`}>
              Figma
            </th>
          </tr>
        </thead>
        <tbody>
          {componentes.map(([nombre, c]) => (
            <tr key={nombre} className="even:bg-background-neutral-subtle">
              <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                {nombre}
              </th>
              <td className="p-space-sm">
                <Badge variant={VARIANTE[c.state]} size="sm">
                  {c.state}
                </Badge>
              </td>
              {CRITERIOS.map(({ clave, nombre: criterio }) => (
                <Casilla key={clave} nombre={criterio} criterio={c.criteria[clave]} />
              ))}
              <Casilla nombre="Figma" criterio={c.figma} />
            </tr>
          ))}
        </tbody>
      </table>

      {conFaltas.length > 0 && (
        <Card variant="outlined">
          <CardHeader heading="Qué le falta a cada componente" headingLevel={2} />
          <div className="flex flex-col gap-space-md">
            {conFaltas.map(([nombre, c]) => (
              <div key={nombre} className="flex flex-col gap-space-2xs">
                <h3 className="text-label text-text-neutral-strong">{nombre}</h3>
                <ul className="flex flex-col gap-space-2xs">
                  {[...CRITERIOS.map(({ clave, nombre: n }) => ({ n, criterio: c.criteria[clave] })), { n: 'Figma', criterio: c.figma }]
                    .filter(({ criterio }) => marca(criterio) === 'falla')
                    .flatMap(({ n, criterio }) =>
                      criterio.missing.map((m) => (
                        <li key={`${n}-${m}`} className="text-body text-text-neutral">
                          <strong>{n}:</strong> {m}
                        </li>
                      )),
                    )}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

const meta = {
  title: 'Datos/Estado de componentes',
  component: EstadoDeComponentes,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof EstadoDeComponentes>

export default meta
type Story = StoryObj<typeof meta>

/**
 * El estado de cada componente, leído de metrics/metrics.json. La prueba comprueba que sale
 * una fila por componente con su estado y que Tab no se para en la página, porque no tiene
 * nada que se pulse.
 */
export const Pagina: Story = {
  name: 'Estado de componentes',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const filas = Object.keys(entrada?.components ?? {})
    for (const nombre of filas) await expect(canvas.getByRole('rowheader', { name: nombre })).toBeInTheDocument()
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement)).toBe(false)
  },
}
