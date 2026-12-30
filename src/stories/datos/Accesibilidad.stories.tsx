import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../teclado'
import { Card, CardHeader } from '@/components'
import metricasJson from '../../../metrics/metrics.json'
import { Grafico } from './Grafico'
import { CABECERA, Casilla, ComoSeCalcula, Encabezado, SinDatos } from './Piezas'
import { AREAS, REGLAS, desdeElPrimero, notaAccesibilidad, notaComponente, notaRegla, serie, ultimaCompleta } from './metricas'
import type { HistoricoMetricas } from './metricas'

// Esta página solo lee metrics/metrics.json, que escribe npm run checks con a11yByComponent
// de scripts/checks/metricas.mjs. No copies aquí ningún resultado.
const metricas = metricasJson as HistoricoMetricas
const entrada = ultimaCompleta(metricas)

function PaginaAccesibilidad() {
  const a11y = entrada?.a11y
  if (!entrada || !a11y) return <SinDatos />
  const componentes = Object.entries(a11y).sort(([a], [b]) => a.localeCompare(b))
  const conFallos = componentes.filter(([, r]) => REGLAS.some(({ clave }) => !r[clave].ok))
  return (
    <div className="flex flex-col gap-space-2xl">
      <Encabezado titulo="Accesibilidad" entrada={entrada}>
        Si cada componente cumple las cuatro reglas de docs/accesibilidad.md, con una nota por componente y por regla, y
        cómo cambia la nota cada día.
      </Encabezado>

      <section aria-labelledby="por-componente" className="flex flex-col gap-space-md">
        <h2 id="por-componente" className="text-title text-text-neutral-strong">
          Nota por componente y por regla
        </h2>
        <table className="w-full table-fixed">
          <caption className="sr-only">Si cada componente cumple cada regla de accesibilidad, con la nota de cada uno y de cada regla</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CABECERA} text-left`}>
                Componente
              </th>
              {REGLAS.map(({ clave, nombre }) => (
                <th key={clave} scope="col" className={`${CABECERA} text-center`}>
                  {nombre}
                </th>
              ))}
              <th scope="col" className={`${CABECERA} text-right`}>
                Nota
              </th>
            </tr>
          </thead>
          <tbody>
            {componentes.map(([nombre, reglas]) => (
              <tr key={nombre} className="even:bg-background-neutral-subtle">
                <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                  {nombre}
                </th>
                {REGLAS.map(({ clave, nombre: regla }) => (
                  <Casilla
                    key={clave}
                    ok={reglas[clave].ok}
                    texto={reglas[clave].ok ? `${regla}: la cumple.` : `${regla}: no la cumple. ${reglas[clave].problems.join(' ')}`}
                  />
                ))}
                <td className="p-space-sm text-right text-label text-text-neutral-strong">{notaComponente(reglas)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                Nota de la regla
              </th>
              {REGLAS.map(({ clave }) => (
                <td key={clave} className="p-space-sm text-center text-label text-text-neutral-strong">
                  {notaRegla(a11y, clave) ?? '—'}
                </td>
              ))}
              <td className="p-space-sm text-right text-label text-text-neutral-strong">{entrada.scores?.accesibilidad ?? '—'}</td>
            </tr>
          </tfoot>
        </table>
        <ComoSeCalcula>
          La nota de un componente son las reglas que cumple, de las cuatro, sobre 100. La nota de una regla son los
          componentes que la cumplen, de todos, sobre 100. La de abajo a la derecha es la del área:{' '}
          {AREAS.find((a) => a.clave === 'accesibilidad')!.como}
        </ComoSeCalcula>
        <dl className="flex flex-col gap-space-xs">
          {REGLAS.map(({ clave, nombre, como }) => (
            <div key={clave} className="flex flex-col">
              <dt className="text-label text-text-neutral-strong">{nombre}</dt>
              <dd className="text-body text-text-neutral">{como}</dd>
            </div>
          ))}
        </dl>
      </section>

      {conFallos.length > 0 && (
        <Card variant="outlined">
          <CardHeader heading="Qué falla" headingLevel={2} />
          <ul className="flex flex-col gap-space-2xs">
            {conFallos.flatMap(([nombre, reglas]) =>
              REGLAS.filter(({ clave }) => !reglas[clave].ok).flatMap(({ clave, nombre: regla }) =>
                reglas[clave].problems.map((p) => (
                  <li key={`${nombre}-${clave}-${p}`} className="text-body text-text-neutral">
                    <strong>
                      {nombre} · {regla}:
                    </strong>{' '}
                    {p}
                  </li>
                )),
              ),
            )}
          </ul>
        </Card>
      )}

      <section aria-labelledby="por-dia" className="flex flex-col gap-space-md">
        <h2 id="por-dia" className="text-title text-text-neutral-strong">
          Por día
        </h2>
        <div className="grid gap-space-md sm:grid-cols-2 lg:grid-cols-3">
          <Card variant="outlined">
            <CardHeader heading="Todas las reglas" headingLevel={3} />
            <Grafico titulo="Nota de accesibilidad" puntos={desdeElPrimero(serie(metricas, (h) => notaAccesibilidad(h)))} maximo={100} />
          </Card>
          {REGLAS.map(({ clave, nombre }) => (
            <Card key={clave} variant="outlined">
              <CardHeader heading={nombre} headingLevel={3} />
              <Grafico titulo={`Nota de ${nombre}`} puntos={desdeElPrimero(serie(metricas, (h) => notaAccesibilidad(h, clave)))} maximo={100} />
            </Card>
          ))}
        </div>
        <ComoSeCalcula>
          Cada punto es la nota de un día en que se pasó npm run checks. Los días calculados desde git no tienen esta nota,
          porque las historias de Storybook no se pueden volver a abrir con el código de entonces.
        </ComoSeCalcula>
      </section>
    </div>
  )
}

const meta = {
  title: 'Datos/Accesibilidad',
  component: PaginaAccesibilidad,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof PaginaAccesibilidad>

export default meta
type Story = StoryObj<typeof meta>

/** Una fila por componente, con su nota; Tab recorre los «Ver los datos» de los gráficos. */
export const Pagina: Story = {
  name: 'Accesibilidad',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const nombre of Object.keys(entrada?.a11y ?? {})) await expect(canvas.getByRole('rowheader', { name: nombre })).toBeInTheDocument()
    for (const s of canvasElement.querySelectorAll('summary')) {
      await userEvent.tab()
      await expect(s).toHaveFocus()
      await expectFocusRing(s)
    }
  },
}
