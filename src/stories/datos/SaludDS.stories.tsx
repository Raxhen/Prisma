import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../teclado'
import { Badge, Card, CardHeader } from '@/components'
import metricasJson from '../../../metrics/metrics.json'
import { ComoSeCalcula, Encabezado, SinDatos } from './Piezas'
import { Grafico } from './Grafico'
import { AREAS, TENDENCIAS, cambio, desdeElPrimero, serie, ultimaCompleta } from './metricas'
import type { HistoricoMetricas, Punto } from './metricas'

// Esta página solo lee metrics/metrics.json, que escribe npm run checks. No copies aquí
// ningún número: cómo se calcula cada uno está en scripts/checks/metricas.mjs.
const metricas = metricasJson as HistoricoMetricas
const entrada = ultimaCompleta(metricas)

/** Si una serie que tiene que bajar ha bajado, ha subido o sigue igual. */
function Direccion({ puntos }: { puntos: Punto[] }) {
  const c = cambio(puntos)
  if (c === null) return <Badge variant="neutral">Un solo día</Badge>
  if (c < 0) return <Badge variant="success">Baja {Math.abs(c)}</Badge>
  if (c > 0) return <Badge variant="error">Sube {c}</Badge>
  return <Badge variant="neutral">Igual</Badge>
}

function SaludDelDS() {
  if (!entrada?.scores || !entrada.trend) return <SinDatos />
  const fallos = desdeElPrimero(serie(metricas, (h) => h.trend?.checkErrors))
  const hallazgos = desdeElPrimero(serie(metricas, (h) => h.trend?.auditFindings))
  const marca = entrada.brand
  return (
    <div className="flex flex-col gap-space-2xl">
      <Encabezado titulo="Salud del DS" entrada={entrada}>
        Una nota de 0 a 100 por área y su evolución, lo que tiene que bajar y lo que cuesta cambiar el color de marca.
        Ninguna nota usa el número de componentes: tener más componentes no es mejor si no están completos.
      </Encabezado>

      <section aria-labelledby="notas" className="flex flex-col gap-space-md">
        <h2 id="notas" className="text-title text-text-neutral-strong">
          Nota por área
        </h2>
        <div className="grid gap-space-md sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map(({ clave, nombre, como }) => {
            const nota = entrada.scores![clave]
            return (
              <Card key={clave} variant="outlined">
                <CardHeader heading={nombre} headingLevel={3} />
                <div className="flex flex-col gap-space-sm">
                  <p className="text-display text-text-neutral-strong">
                    {nota === null ? '—' : nota}
                    <span className="sr-only"> de 100</span>
                  </p>
                  <Grafico titulo={`Nota de ${nombre}`} puntos={desdeElPrimero(serie(metricas, (h) => h.scores?.[clave]))} maximo={100} />
                  <ComoSeCalcula>{como}</ComoSeCalcula>
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="tendencia" className="flex flex-col gap-space-md">
        <h2 id="tendencia" className="text-title text-text-neutral-strong">
          Lo que tiene que bajar
        </h2>
        <div className="grid gap-space-md lg:grid-cols-2">
          <Card variant="outlined">
            <CardHeader heading="Fallos de los checks" headingLevel={3} action={<Direccion puntos={fallos} />} />
            <div className="flex flex-col gap-space-sm">
              <Grafico titulo="Fallos de los checks" puntos={fallos} />
              <ComoSeCalcula>{TENDENCIAS.checkErrors}</ComoSeCalcula>
            </div>
          </Card>
          <Card variant="outlined">
            <CardHeader
              heading="Hallazgos de la auditoría"
              description={entrada.audit ? `Quedan ${entrada.audit.presentes.length} de ${entrada.audit.total}.` : undefined}
              headingLevel={3}
              action={<Direccion puntos={hallazgos} />}
            />
            <div className="flex flex-col gap-space-sm">
              <Grafico titulo="Hallazgos de la auditoría que siguen en el código" puntos={hallazgos} />
              <ComoSeCalcula>{TENDENCIAS.auditFindings}</ComoSeCalcula>
            </div>
          </Card>
        </div>
      </section>

      <section aria-labelledby="marca" className="flex flex-col gap-space-md">
        <h2 id="marca" className="text-title text-text-neutral-strong">
          Cambiar el color de marca
        </h2>
        <Card variant="outlined">
          <CardHeader
            heading="Tokens que hay que tocar"
            headingLevel={3}
            action={
              marca ? (
                <Badge variant={marca.count === 1 ? 'success' : 'warning'}>{marca.count === 1 ? 'Uno, como debe ser' : 'Debería ser uno'}</Badge>
              ) : undefined
            }
          />
          <div className="flex flex-col gap-space-sm">
            <p className="text-display text-text-neutral-strong">{marca ? marca.count : '—'}</p>
            {marca && (
              <p className="text-body text-text-neutral">
                Hoy la escala de la marca tiene {marca.brandSteps} tonos escritos a mano, y los tokens usan {marca.used.length}
                {marca.copies.length ? `; además, ${marca.copies.length} tokens repiten uno de esos colores` : ''}. Para que sea uno,
                los demás tonos tendrían que calcularse a partir del tono 700.
              </p>
            )}
            <Grafico titulo="Tokens que hay que tocar para cambiar el color de marca" puntos={desdeElPrimero(serie(metricas, (h) => h.trend?.brandTokens))} />
            <ComoSeCalcula>{TENDENCIAS.brandTokens}</ComoSeCalcula>
          </div>
        </Card>
      </section>
    </div>
  )
}

const meta = {
  title: 'Datos/Salud del DS',
  component: SaludDelDS,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SaludDelDS>

export default meta
type Story = StoryObj<typeof meta>

/**
 * La salud del DS, leída de metrics/metrics.json. La prueba comprueba que sale la nota de
 * cada área con su explicación, y que Tab recorre los «Ver los datos» de los gráficos, con
 * el anillo de foco.
 */
export const Pagina: Story = {
  name: 'Salud del DS',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const { nombre } of AREAS) await expect(canvas.getByRole('heading', { level: 3, name: nombre })).toBeInTheDocument()
    await expect(canvas.getAllByText('Cómo se calcula:').length).toBeGreaterThanOrEqual(AREAS.length + 3)
    const resumenes = canvasElement.querySelectorAll('summary')
    for (const s of resumenes) {
      await userEvent.tab()
      await expect(s).toHaveFocus()
      await expectFocusRing(s)
    }
  },
}
