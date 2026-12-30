import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Badge, Card, CardHeader } from '@/components'
import metricasJson from '../../../metrics/metrics.json'
import { CABECERA, ComoSeCalcula, Encabezado, SinDatos } from './Piezas'
import { AREAS, ultimaCompleta } from './metricas'
import type { HistoricoMetricas } from './metricas'

// Esta página solo lee metrics/metrics.json, que escribe npm run checks con aiReadable y
// aiUsage de scripts/checks/metricas.mjs (esta, a partir de evals/resultados.json).
const metricas = metricasJson as HistoricoMetricas
const entrada = ultimaCompleta(metricas)

const QUE_SE_MIRA: Record<string, string> = {
  agents: 'Existe AGENTS.md, y todas las rutas de archivos y los comandos npm run que cita existen.',
  contratos: 'Cada componente de src/components/ tiene su contrato en contracts/, y el check contracts no marca fallos de esquema ni de código distinto del contrato (los tests no cuentan aquí).',
  'prop-map': 'Existe docs/prop-map.md y el check prop-map pasa: cada prop de cada contrato está en el mapa y ninguna es de las prohibidas.',
  skills: 'Cada carpeta de .claude/skills/ tiene su SKILL.md con name y description, y las rutas de archivos que cita existen.',
}

const porcentaje = (parte: number, total: number) => (total ? Math.round((100 * parte) / total) : 0)

function PreparacionParaIA() {
  const ai = entrada?.ai
  if (!entrada || !ai) return <SinDatos />
  const lee = porcentaje(ai.readable.filter((c) => c.ok).length, ai.readable.length)
  const usa = porcentaje(ai.usage.passed, ai.usage.expected)
  return (
    <div className="flex flex-col gap-space-2xl">
      <Encabezado titulo="Preparación para IA" entrada={entrada}>
        Si un agente de IA puede leer el DS (lo que necesita existe y está al día) y si lo usa bien (lo que dicen los evals).
      </Encabezado>

      <div className="grid gap-space-md sm:grid-cols-3">
        <Card variant="outlined">
          <CardHeader heading="Nota" headingLevel={2} />
          <div className="flex flex-col gap-space-sm">
            <p className="text-display text-text-neutral-strong">
              {entrada.scores?.ia ?? '—'}
              <span className="sr-only"> de 100</span>
            </p>
            <ComoSeCalcula>{AREAS.find((a) => a.clave === 'ia')!.como}</ComoSeCalcula>
          </div>
        </Card>
        <Card variant="outlined">
          <CardHeader heading="Lo puede leer" headingLevel={2} />
          <div className="flex flex-col gap-space-sm">
            <p className="text-display text-text-neutral-strong">
              {lee}
              <span className="sr-only"> de 100</span>
            </p>
            <ComoSeCalcula>
              Las condiciones que se cumplen, de las {ai.readable.length} de abajo, sobre 100.
            </ComoSeCalcula>
          </div>
        </Card>
        <Card variant="outlined">
          <CardHeader heading="Lo usa bien" headingLevel={2} />
          <div className="flex flex-col gap-space-sm">
            <p className="text-display text-text-neutral-strong">
              {usa}
              <span className="sr-only"> de 100</span>
            </p>
            <ComoSeCalcula>
              Los intentos desde main que aciertan ({ai.usage.passed}), de todos los que tocan ({ai.usage.expected}), sobre
              100. De esos, {ai.usage.reviewed} están revisados por una persona; los que faltan cuentan como no acertados.
            </ComoSeCalcula>
          </div>
        </Card>
      </div>

      <section aria-labelledby="leer" className="flex flex-col gap-space-md">
        <h2 id="leer" className="text-title text-text-neutral-strong">
          ¿Lo puede leer?
        </h2>
        <div className="grid gap-space-md sm:grid-cols-2">
          {ai.readable.map((c) => (
            <Card key={c.id} variant="outlined">
              <CardHeader
                heading={c.name}
                headingLevel={3}
                action={<Badge variant={c.ok ? 'success' : 'warning'}>{c.ok ? 'Al día' : 'No está al día'}</Badge>}
              />
              <div className="flex flex-col gap-space-sm">
                {c.problems.length > 0 && (
                  <ul className="flex flex-col gap-space-2xs">
                    {c.problems.map((p) => (
                      <li key={p} className="text-body text-text-neutral">
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <ComoSeCalcula>{QUE_SE_MIRA[c.id] ?? ''}</ComoSeCalcula>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="usar" className="flex flex-col gap-space-md">
        <h2 id="usar" className="text-title text-text-neutral-strong">
          ¿Lo usa bien?
        </h2>
        <table className="w-full">
          <caption className="sr-only">Intentos que aciertan en cada encargo de evals, desde la rama antes y desde main</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CABECERA} text-left`}>
                Encargo
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                Antes (rama antes)
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                Después (main)
              </th>
            </tr>
          </thead>
          <tbody>
            {ai.usage.prompts.map((p) => (
              <tr key={p.id} className="even:bg-background-neutral-subtle">
                <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                  {p.id}
                </th>
                {[p.before, p.after].map((b, k) => (
                  <td key={k} className="p-space-sm text-right text-body text-text-neutral">
                    {b.reviewed === 0 ? 'sin pasar' : `${b.passed} de ${b.reviewed} aciertan`}
                    {b.reviewed > 0 && b.reviewed < p.expected ? ` (faltan ${p.expected - b.reviewed})` : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <ComoSeCalcula>
          Sale de evals/resultados.json: cada encargo de evals/prompts/ se pasa {ai.usage.prompts[0]?.expected ?? 5} veces
          desde la rama antes (sin reglas) y otras tantas desde main, y una persona revisa cada intento con su checklist.
          Solo cuentan los intentos revisados. El detalle de cada encargo está en la página Datos/Evals.
        </ComoSeCalcula>
      </section>
    </div>
  )
}

const meta = {
  title: 'Datos/Preparación para IA',
  component: PreparacionParaIA,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof PreparacionParaIA>

export default meta
type Story = StoryObj<typeof meta>

/** Las cuatro condiciones y una fila por encargo; Tab no se para, porque no hay nada que se pulse. */
export const Pagina: Story = {
  name: 'Preparación para IA',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const c of entrada?.ai?.readable ?? []) await expect(canvas.getByRole('heading', { level: 3, name: c.name })).toBeInTheDocument()
    for (const p of entrada?.ai?.usage.prompts ?? []) await expect(canvas.getByRole('rowheader', { name: p.id })).toBeInTheDocument()
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement)).toBe(false)
  },
}
