import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Badge, Card, CardHeader } from '@/components'
import metricasJson from '../../../metrics/metrics.json'
import { formatoFecha } from './estado'
import { CABECERA, ComoSeCalcula } from './Piezas'
import { CATEGORIAS, FRICCION, GRAVEDADES, NOTA_GLOBAL, deGravedad, friccion, porcentajeTotal, sinUsar, ultimaAuditoria, vecesPieza } from './uso'
import type { ConAuditorias, Cuenta, Hallazgo, Sitio } from './uso'

// Esta página solo lee la lista audits de metrics/metrics.json, que escribe la skill ds-audit.
// No copies aquí ningún número: cómo se pone cada nota está en .claude/skills/ds-audit/SKILL.md.
const auditoria = ultimaAuditoria(metricasJson as ConAuditorias)

/** Cuántos hallazgos hay de cada gravedad, con una etiqueta por gravedad que tenga alguno. */
function Cuentas({ cuenta }: { cuenta: Cuenta }) {
  const conAlguno = GRAVEDADES.filter((g) => cuenta[g.clave] > 0)
  if (!conAlguno.length) return <Badge variant="success">Sin hallazgos</Badge>
  return (
    <div className="flex flex-wrap gap-space-xs">
      {conAlguno.map((g) => (
        <Badge key={g.clave} variant={g.variante} size="sm">
          {`${cuenta[g.clave]} ${g.nombre.toLowerCase()}`}
        </Badge>
      ))}
    </div>
  )
}

function Sitios({ sitios }: { sitios: Sitio[] }) {
  if (!sitios.length) return <>—</>
  return (
    <>
      {sitios.map((s, k) => (
        <span key={s.file}>
          {k > 0 && ', '}
          <code className="font-mono">{s.file}</code> ({s.count})
        </span>
      ))}
    </>
  )
}

/** Un texto del informe: lo que va entre comillas invertidas (`así`) sale como código. */
function Texto({ children }: { children: string }) {
  return (
    <>
      {children.split('`').map((trozo, k) =>
        k % 2 ? (
          <code key={k} className="font-mono">
            {trozo}
          </code>
        ) : (
          trozo
        ),
      )}
    </>
  )
}

/** Un hallazgo: su número, dónde está, qué pasa y cómo se arreglaría. */
function UnHallazgo({ h }: { h: Hallazgo }) {
  return (
    <li className="flex flex-col gap-space-2xs border-b border-border-neutral pb-space-md last:border-b-0 last:pb-space-none">
      <p className="text-label text-text-neutral-strong">
        {h.id} · <code className="font-mono">{h.location}</code>
        {h.component ? ` · ${h.component}` : ''}
      </p>
      <p className="text-body text-text-neutral">
        <Texto>{h.summary}</Texto>
      </p>
      <p className="text-body text-text-neutral">
        <strong>Cómo se arreglaría:</strong> <Texto>{h.fix}</Texto>
      </p>
    </li>
  )
}

function Uso() {
  if (!auditoria)
    return (
      <p className="text-body text-text-neutral">
        Todavía no hay ninguna auditoría: pasa la skill <code className="font-mono">ds-audit</code>.
      </p>
    )
  const pantallas = Object.entries(auditoria.screens)
  const total = porcentajeTotal(auditoria.screens)
  const noUsados = sinUsar(auditoria.usage)
  const grupos = friccion(auditoria.items)
  return (
    <div className="flex flex-col gap-space-2xl">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral-strong">Uso</h1>
        <p className="text-body text-text-neutral">
          Cómo se usa Prisma en el código: una nota de la A a la F por categoría, qué parte de cada pantalla está hecha con
          componentes, dónde se usa cada uno, qué cuesta usarlos y cada hallazgo. Nada de esto está arreglado: la auditoría solo
          lo apunta.
        </p>
        <p className="text-body text-text-neutral">
          Última auditoría: {formatoFecha(auditoria.date)}, del commit <code className="font-mono">{auditoria.commit.slice(0, 7)}</code>,
          con la skill <code className="font-mono">ds-audit</code>. El informe entero está en{' '}
          <code className="font-mono">docs/auditoria.md</code>.
        </p>
      </div>

      <section aria-labelledby="notas" className="flex flex-col gap-space-md">
        <h2 id="notas" className="text-title text-text-neutral-strong">
          Nota por categoría
        </h2>
        <div className="grid gap-space-md sm:grid-cols-2 lg:grid-cols-3">
          <Card variant="outlined">
            <CardHeader heading="Global" headingLevel={3} action={<Cuentas cuenta={auditoria.findings} />} />
            <div className="flex flex-col gap-space-sm">
              <p className="text-display text-text-neutral-strong">
                {auditoria.grades.global}
                <span className="sr-only">, en una escala de la A a la F</span>
              </p>
              <ComoSeCalcula>{NOTA_GLOBAL}</ComoSeCalcula>
            </div>
          </Card>
          {CATEGORIAS.map(({ clave, nombre, como }) => (
            <Card key={clave} variant="outlined">
              <CardHeader heading={nombre} headingLevel={3} action={<Cuentas cuenta={auditoria.byCategory[clave]} />} />
              <div className="flex flex-col gap-space-sm">
                <p className="text-display text-text-neutral-strong">
                  {auditoria.grades[clave]}
                  <span className="sr-only">, en una escala de la A a la F</span>
                </p>
                {clave === 'html' && total !== null && (
                  <p className="text-body text-text-neutral">{total} % de los elementos de las pantallas son componentes de Prisma.</p>
                )}
                <ComoSeCalcula>{como}</ComoSeCalcula>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="pantallas" className="flex flex-col gap-space-md">
        <h2 id="pantallas" className="text-title text-text-neutral-strong">
          Uso por pantalla
        </h2>
        <table className="w-full">
          <caption className="sr-only">Qué parte de cada pantalla está hecha con componentes de Prisma</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CABECERA} text-left`}>
                Pantalla
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                Con componentes
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                De Prisma
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                A mano
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                Estructura
              </th>
            </tr>
          </thead>
          <tbody>
            {pantallas.map(([file, p]) => (
              <tr key={file} className="even:bg-background-neutral-subtle">
                <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                  <code className="font-mono">{file}</code>
                </th>
                <td className="p-space-sm text-right text-body text-text-neutral-strong">{p.percent} %</td>
                <td className="p-space-sm text-right text-body text-text-neutral">{p.prisma}</td>
                <td className="p-space-sm text-right text-body text-text-neutral">{p.handmade}</td>
                <td className="p-space-sm text-right text-body text-text-neutral">{p.structure}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ComoSeCalcula>
          De cada pantalla de src/screens/, los elementos que son componentes de Prisma entre esos más los hechos a mano (HTML
          con color, texto, borde, radio o sombra propios, aunque sean de tokens). La estructura, los contenedores sin aspecto
          propio, y los iconos de Tabler no cuentan, porque una pantalla siempre los necesita.
        </ComoSeCalcula>
      </section>

      <section aria-labelledby="componentes" className="flex flex-col gap-space-md">
        <h2 id="componentes" className="text-title text-text-neutral-strong">
          Dónde se usa cada componente
        </h2>
        <table className="w-full">
          <caption className="sr-only">Dónde se usa cada componente y cada pieza, y cuántas veces</caption>
          <thead>
            <tr>
              <th scope="col" className={`${CABECERA} text-left`}>
                Componente
              </th>
              <th scope="col" className={`${CABECERA} text-right`}>
                Veces
              </th>
              <th scope="col" className={`${CABECERA} text-left`}>
                Pantallas
              </th>
              <th scope="col" className={`${CABECERA} text-left`}>
                Dentro de
              </th>
              <th scope="col" className={`${CABECERA} text-left`}>
                Otras páginas
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(auditoria.usage).flatMap(([componente, u]) =>
              Object.entries(u.pieces).map(([pieza, p]) => (
                <tr key={pieza} className="even:bg-background-neutral-subtle">
                  <th scope="row" className="p-space-sm text-left text-label text-text-neutral-strong">
                    {pieza === componente ? pieza : `${componente} · ${pieza}`}
                  </th>
                  <td className="p-space-sm text-right text-body text-text-neutral-strong">{vecesPieza(p)}</td>
                  <td className="p-space-sm text-body text-text-neutral">
                    <Sitios sitios={p.screens} />
                  </td>
                  <td className="p-space-sm text-body text-text-neutral">
                    {p.inside.length ? p.inside.map((s) => `${s.component} (${s.count})`).join(', ') : '—'}
                  </td>
                  <td className="p-space-sm text-body text-text-neutral">
                    <Sitios sitios={p.pages} />
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
        <ComoSeCalcula>
          Las veces que aparece en el código de las pantallas, dentro de otros componentes y en otras páginas de la app, como la
          de muestra (src/pages/Tailwind.tsx). Un componente dentro de un bucle cuenta una vez, aunque se pinte varias. Las
          historias y los tests no cuentan.
        </ComoSeCalcula>
      </section>

      <section aria-labelledby="sin-usar" className="flex flex-col gap-space-md">
        <h2 id="sin-usar" className="text-title text-text-neutral-strong">
          Sin usar en ninguna pantalla
        </h2>
        {noUsados.length ? (
          <ul className="flex flex-col gap-space-xs">
            {noUsados.map((n) => (
              <li key={n.pieza} className="flex flex-wrap items-center gap-space-sm text-body text-text-neutral">
                <span className="text-label text-text-neutral-strong">
                  {n.pieza === n.componente ? n.pieza : `${n.componente} · ${n.pieza}`}
                </span>
                <Badge variant={n.scope === 'general' && n.pieza === n.componente ? 'warning' : 'neutral'} size="sm">
                  {n.pieza !== n.componente ? 'pieza' : n.scope}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body text-text-neutral">Todas las pantallas juntas usan todos los componentes.</p>
        )}
        <ComoSeCalcula>
          Un componente que no aparece en ninguna pantalla, ni dentro de otro componente que sí aparezca. Si su contrato dice
          que es para cualquier pantalla (general), es un aviso: puede sobrar, o las pantallas lo están imitando. Si es para una
          sola (specific), o es una pieza de otro, es info.
        </ComoSeCalcula>
      </section>

      <section aria-labelledby="friccion" className="flex flex-col gap-space-md">
        <h2 id="friccion" className="text-title text-text-neutral-strong">
          Fricción
        </h2>
        <ol className="flex flex-col gap-space-md">
          {grupos.map(({ componente, hallazgos }) => (
            <li key={componente}>
              <Card variant="outlined">
                <CardHeader
                  heading={componente}
                  headingLevel={3}
                  action={<Badge variant="neutral">{`${hallazgos.length} ${hallazgos.length === 1 ? 'hallazgo' : 'hallazgos'}`}</Badge>}
                />
                <ul className="flex flex-col gap-space-xs">
                  {hallazgos.map((h) => (
                    <li key={h.id} className="text-body text-text-neutral">
                      <span className="text-label text-text-neutral-strong">{h.id}</span>, {h.friction}:{' '}
                      <Texto>{h.summary}</Texto>
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          ))}
        </ol>
        <ComoSeCalcula>
          Los componentes ordenados de más a menos hallazgos, sin los de info; «Sin componente» junta los que no son de ninguno.
          Cada hallazgo dice por qué ha pasado: falta documentación ({FRICCION['falta documentación']}), API confusa (
          {FRICCION['API confusa']}) o falta un componente ({FRICCION['falta un componente']}).
        </ComoSeCalcula>
      </section>

      <section aria-labelledby="hallazgos" className="flex flex-col gap-space-md">
        <h2 id="hallazgos" className="text-title text-text-neutral-strong">
          Hallazgos por gravedad
        </h2>
        {GRAVEDADES.map((g) => {
          const lista = deGravedad(auditoria.items, g.clave)
          return (
            <Card key={g.clave} variant="outlined">
              <CardHeader heading={g.nombre} description={g.como} headingLevel={3} action={<Badge variant={g.variante}>{String(lista.length)}</Badge>} />
              {lista.length ? (
                <ul className="flex flex-col gap-space-md">
                  {lista.map((h) => (
                    <UnHallazgo key={h.id} h={h} />
                  ))}
                </ul>
              ) : (
                <p className="text-body text-text-neutral">Ninguno.</p>
              )}
            </Card>
          )
        })}
      </section>
    </div>
  )
}

const meta = {
  title: 'Datos/Uso',
  component: Uso,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Uso>

export default meta
type Story = StoryObj<typeof meta>

/**
 * El uso de Prisma, leído de la última auditoría de metrics/metrics.json. La prueba comprueba
 * que sale la nota de cada categoría con su explicación y las tres gravedades, y que la página
 * no tiene nada a lo que se llegue con Tab.
 */
export const Pagina: Story = {
  name: 'Uso',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 1, name: 'Uso' })).toBeInTheDocument()
    if (!auditoria) return
    for (const { nombre } of CATEGORIAS) await expect(canvas.getByRole('heading', { level: 3, name: nombre })).toBeInTheDocument()
    for (const { nombre } of GRAVEDADES) await expect(canvas.getByRole('heading', { level: 3, name: nombre })).toBeInTheDocument()
    await expect(canvas.getAllByText('Cómo se calcula:').length).toBeGreaterThanOrEqual(CATEGORIAS.length + 5)
    await expect(canvasElement.querySelectorAll('a, button, input, [tabindex]').length).toBe(0)
  },
}
