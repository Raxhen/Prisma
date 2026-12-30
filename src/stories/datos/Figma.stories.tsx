import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Badge, Card, CardHeader } from '@/components'
import type { BadgeProps } from '@/components'
import metricasJson from '../../../metrics/metrics.json'
import { CABECERA, ComoSeCalcula, Encabezado, SinDatos } from './Piezas'
import { AREAS, ESTADOS_FIGMA, propiedadesQueDifieren, ultimaCompleta } from './metricas'
import type { EstadoFigma, HistoricoMetricas } from './metricas'

// Esta página solo lee metrics/metrics.json, que escribe npm run checks con figmaByComponent
// de scripts/checks/metricas.mjs. No copies aquí ningún estado.
const metricas = metricasJson as HistoricoMetricas
const entrada = ultimaCompleta(metricas)

const VARIANTE: Record<EstadoFigma, NonNullable<BadgeProps['variant']>> = {
  alineado: 'success',
  desfasado: 'warning',
  'sin pasar': 'neutral',
}

function PaginaFigma() {
  const figma = entrada?.figma
  if (!entrada || !figma) return <SinDatos />
  const componentes = Object.entries(figma.components).sort(([a], [b]) => a.localeCompare(b))
  const cuenta = (e: EstadoFigma) => componentes.filter(([, c]) => c.state === e).length
  // En los que no se han pasado faltan todas, y la tabla ya lo dice: aquí solo los desfasados.
  const conDiferencias = componentes.filter(([, c]) => c.state === 'desfasado')
  return (
    <div className="flex flex-col gap-space-2xl">
      <Encabezado titulo="Figma" entrada={entrada}>
        Si cada componente está en Figma igual que en el código, y en qué propiedades difiere. El código y los contratos
        mandan (ADR-003): si no coinciden, se pone al día Figma.
      </Encabezado>

      <div className="grid gap-space-md sm:grid-cols-3">
        {ESTADOS_FIGMA.map(({ clave, como }) => (
          <Card key={clave} variant="outlined">
            <CardHeader heading={clave[0].toUpperCase() + clave.slice(1)} headingLevel={2} action={<Badge variant={VARIANTE[clave]}>{clave}</Badge>} />
            <div className="flex flex-col gap-space-sm">
              <p className="text-display text-text-neutral-strong">
                {cuenta(clave)}
                <span className="sr-only"> de {componentes.length} componentes</span>
              </p>
              <ComoSeCalcula>{como}</ComoSeCalcula>
            </div>
          </Card>
        ))}
      </div>

      <section aria-labelledby="componentes" className="flex flex-col gap-space-md">
        <h2 id="componentes" className="text-title text-text-neutral-strong">
          Cada componente
        </h2>
        <table className="w-full">
          <caption className="sr-only">El estado de cada componente en Figma y las propiedades en las que difiere</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CABECERA} text-left`}>
                Componente
              </th>
              <th scope="col" className={`${CABECERA} text-left`}>
                Estado
              </th>
              <th scope="col" className={`${CABECERA} text-left`}>
                Propiedades que difieren
              </th>
            </tr>
          </thead>
          <tbody>
            {componentes.map(([nombre, c]) => {
              const props = propiedadesQueDifieren(c)
              return (
                <tr key={nombre} className="even:bg-background-neutral-subtle">
                  <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                    {nombre}
                  </th>
                  <td className="p-space-sm">
                    <Badge variant={VARIANTE[c.state]} size="sm">
                      {c.state}
                    </Badge>
                  </td>
                  <td className="p-space-sm text-body text-text-neutral">
                    {c.state === 'sin pasar' ? (
                      `Todas: ${props.join(', ')}`
                    ) : props.length ? (
                      props.map((p, k) => (
                        <span key={p}>
                          {k > 0 && ', '}
                          <code className="font-mono">{p}</code>
                        </span>
                      ))
                    ) : c.differences.length ? (
                      'Ninguna; ha cambiado su código, su contrato o su historia'
                    ) : (
                      'Ninguna'
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <ComoSeCalcula>
          Las propiedades que difieren son las que no coinciden entre figma/components.json (lo que guardó la skill
          components-to-figma) y docs/figma-map.md (lo que dice el contrato): una que falta, que sobra, o con otro tipo,
          otros valores u otro valor por defecto. En un componente sin pasar faltan todas. La nota del área:{' '}
          {AREAS.find((a) => a.clave === 'figma')!.como} Hoy es {entrada.scores?.figma ?? '—'}.
        </ComoSeCalcula>
      </section>

      <Card variant="outlined">
        <CardHeader
          heading="Variables de los tokens"
          headingLevel={2}
          action={<Badge variant={figma.variables.ok ? 'success' : 'warning'}>{figma.variables.ok ? 'alineadas' : 'desfasadas'}</Badge>}
        />
        <div className="flex flex-col gap-space-sm">
          {figma.variables.problems.length > 0 && (
            <ul className="flex flex-col gap-space-2xs">
              {figma.variables.problems.map((p) => (
                <li key={p} className="text-body text-text-neutral">
                  {p}
                </li>
              ))}
            </ul>
          )}
          <ComoSeCalcula>
            Cada token de tokens/tokens.json (menos los breakpoints y las sombras) tiene su variable en
            figma/variables.json con el mismo nombre, y su commit es el último que cambió tokens.json. Es el check drift.
          </ComoSeCalcula>
        </div>
      </Card>

      {conDiferencias.length > 0 && (
        <Card variant="outlined">
          <CardHeader heading="Qué difiere en cada componente desfasado" headingLevel={2} />
          <div className="flex flex-col gap-space-md">
            {conDiferencias.map(([nombre, c]) => (
              <div key={nombre} className="flex flex-col gap-space-2xs">
                <h3 className="text-label text-text-neutral-strong">{nombre}</h3>
                <ul className="flex flex-col gap-space-2xs">
                  {c.differences.map((d) => (
                    <li key={d.message} className="text-body text-text-neutral">
                      {d.message}
                    </li>
                  ))}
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
  title: 'Datos/Figma',
  component: PaginaFigma,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof PaginaFigma>

export default meta
type Story = StoryObj<typeof meta>

/** Una fila por componente con su estado; Tab no se para, porque no hay nada que se pulse. */
export const Pagina: Story = {
  name: 'Figma',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const nombre of Object.keys(entrada?.figma?.components ?? {})) await expect(canvas.getByRole('rowheader', { name: nombre })).toBeInTheDocument()
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement)).toBe(false)
  },
}
