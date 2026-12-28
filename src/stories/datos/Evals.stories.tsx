import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Badge, Card, CardHeader } from "@/components";
import resultadosJson from "../../../evals/resultados.json";
import {
  formatoDolares,
  formatoPorcentaje,
  formatoTiempo,
  leerEncargo,
  resumir,
} from "./evals";
import type { Bloque, Resultados, Resumen } from "./evals";

// Esta página solo lee evals/resultados.json y los archivos de evals/prompts/, y los pinta.
// No copies aquí ningún resultado. Solo cuentan los intentos revisados por una persona.
const resultados = resultadosJson as Resultados;
const encargos = import.meta.glob<string>("../../../evals/prompts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const NOMBRE: Record<Bloque, string> = { before: "Antes", after: "Después" };
const RAMA: Record<Bloque, string> = { before: "antes", after: "main" };
const BLOQUES: Bloque[] = ["before", "after"];

/** Texto de Markdown con `código`: quita los enlaces y la negrita, y pinta el código. */
function TextoDelPunto({ texto }: { texto: string }) {
  const limpio = texto
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "");
  return (
    <>
      {limpio.split("`").map((trozo, k) =>
        k % 2 === 1 ? (
          <code key={k} className="font-mono">
            {trozo}
          </code>
        ) : (
          trozo
        ),
      )}
    </>
  );
}

/** Una casilla por intento de runsPerPrompt: rellena si acierta. */
function Barra({
  bloque,
  resumen,
  runs,
}: {
  bloque: Bloque;
  resumen: Resumen;
  runs: number;
}) {
  const texto =
    resumen.pasados === 0
      ? "Todavía no se ha pasado ningún intento."
      : `Se han pasado ${resumen.pasados} de ${runs} y revisado ${resumen.revisados} de ${runs}.`;
  return (
    <div className="flex flex-col gap-space-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-x-space-md">
        <span className="text-label text-text-neutral-strong">
          {NOMBRE[bloque]}{" "}
          <span className="text-text-neutral-subtle">
            (desde {RAMA[bloque]})
          </span>
        </span>
        <span className="text-title text-text-neutral-strong">
          {resumen.aciertos} de {runs}
        </span>
      </div>
      <div
        role="img"
        aria-label={`${NOMBRE[bloque]}: aciertan ${resumen.aciertos} de ${runs} intentos`}
        className="flex gap-space-2xs"
      >
        {Array.from({ length: runs }, (_, k) => (
          <span
            key={k}
            className={
              "h-space-md flex-1 rounded-radius-sm " +
              (k < resumen.aciertos
                ? "bg-background-primary"
                : "border-width-default border-border-neutral-strong")
            }
          />
        ))}
      </div>
      <span className="text-caption text-text-neutral-subtle">{texto}</span>
    </div>
  );
}

function Fila({ dato, valores }: { dato: string; valores: ReactNode[] }) {
  return (
    <tr className="align-top even:bg-background-neutral-subtle">
      <th
        scope="row"
        className="p-space-sm text-left text-label text-text-neutral-strong"
      >
        {dato}
      </th>
      {valores.map((v, k) => (
        <td key={k} className="p-space-sm text-body text-text-neutral">
          {v}
        </td>
      ))}
    </tr>
  );
}

const o = <T,>(valor: T | null, formato: (v: T) => ReactNode) =>
  valor === null ? "—" : formato(valor);

function Encargo({ id, file, checklistPoints }: Resultados["prompts"][number]) {
  const runs = resultados.runsPerPrompt;
  const { titulo, puntos } = leerEncargo(
    encargos[`../../../evals/${file}`] ?? "",
  );
  const resumenes = Object.fromEntries(
    BLOQUES.map((b) => [
      b,
      resumir(
        resultados[b].filter((i) => i.prompt === id),
        checklistPoints,
      ),
    ]),
  ) as Record<Bloque, Resumen>;
  const pasados = resumenes.before.pasados + resumenes.after.pasados;
  const revisados = resumenes.before.revisados + resumenes.after.revisados;
  const estado =
    pasados === 0 ? (
      <Badge variant="neutral">Sin pasar</Badge>
    ) : revisados < pasados ? (
      <Badge variant="warning">Faltan por revisar</Badge>
    ) : (
      <Badge variant="success">Revisado</Badge>
    );

  const peor = (r: Resumen) =>
    r.revisados === 0 ? (
      "—"
    ) : r.puntoQueMasFalla === null ? (
      `Ninguno: los ${r.revisados} revisados pasan los ${checklistPoints} puntos.`
    ) : (
      <>
        <strong>Punto {r.puntoQueMasFalla.numero}</strong>, falla en{" "}
        {r.puntoQueMasFalla.fallos} de {r.revisados}:{" "}
        <TextoDelPunto texto={puntos.get(r.puntoQueMasFalla.numero) ?? ""} />
        {r.puntoQueMasFalla.empatados.length > 0 && (
          <span className="block text-caption text-text-neutral-subtle">
            Empatado con{" "}
            {r.puntoQueMasFalla.empatados.length === 1
              ? "el punto"
              : "los puntos"}{" "}
            {r.puntoQueMasFalla.empatados.join(", ")}.
          </span>
        )}
      </>
    );

  const comparacion = (r: Resumen) =>
    r.revisados === 0 ? (
      "—"
    ) : r.comparacion === null ? (
      `Solo un modelo (${r.modelos.join(", ")}): no hay con qué comparar.`
    ) : (
      <>
        <code className="font-mono">{r.comparacion.barato.model}</code> acierta{" "}
        {r.comparacion.barato.aciertos} de {r.comparacion.barato.revisados}, con
        un coste medio de {formatoDolares(r.comparacion.barato.costeMedio)}.
        {r.comparacion.otros.map((m) => (
          <span key={m.model} className="block">
            Frente a <code className="font-mono">{m.model}</code>: {m.aciertos}{" "}
            de {m.revisados}, con {formatoDolares(m.costeMedio)}.
          </span>
        ))}
      </>
    );

  const columna = (f: (r: Resumen) => ReactNode) =>
    BLOQUES.map((b) => f(resumenes[b]));

  return (
    <Card variant="outlined">
      <CardHeader heading={titulo || id} headingLevel={2} action={estado} />
      <div className="flex flex-col gap-space-lg">
        {BLOQUES.map((b) => (
          <Barra key={b} bloque={b} resumen={resumenes[b]} runs={runs} />
        ))}
        {pasados > 0 && (
          <table className="w-full table-fixed">
            <caption className="sr-only">
              Totales de {titulo || id}, antes y después
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="p-space-sm text-left text-label text-text-neutral-subtle"
                >
                  Dato
                </th>
                {BLOQUES.map((b) => (
                  <th
                    key={b}
                    scope="col"
                    className="p-space-sm text-left text-label text-text-neutral-subtle"
                  >
                    {NOMBRE[b]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Fila
                dato="Acierto"
                valores={columna((r) =>
                  r.revisados === 0
                    ? "—"
                    : `${r.aciertos} de ${r.revisados} revisados (${formatoPorcentaje(r.aciertos / r.revisados)})`,
                )}
              />
              <Fila
                dato="Tiempo medio"
                valores={columna((r) => o(r.tiempoMedio, formatoTiempo))}
              />
              <Fila
                dato="Coste medio"
                valores={columna((r) => o(r.costeMedio, formatoDolares))}
              />
              <Fila
                dato="Coste por intento que acierta"
                valores={columna((r) => o(r.costePorAcierto, formatoDolares))}
              />
              <Fila
                dato="Consistencia"
                valores={columna((r) => o(r.consistencia, formatoPorcentaje))}
              />
              <Fila dato="Modelo más barato" valores={columna(comparacion)} />
              <Fila dato="Punto que más falla" valores={columna(peor)} />
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}

function Evals() {
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral-strong">Evals</h1>
        <p className="text-body text-text-neutral">
          Cuántas veces acierta Claude con Prisma: antes de las reglas, desde la
          rama <code className="font-mono">antes</code>, y después, desde{" "}
          <code className="font-mono">main</code>. Cada encargo se pasa{" "}
          {resultados.runsPerPrompt} veces en cada bloque.
        </p>
        <p className="text-body text-text-neutral">
          <strong>Solo cuentan los intentos revisados por una persona.</strong>{" "}
          Los costes son estimaciones. Cómo se calcula cada dato está en{" "}
          <code className="font-mono">evals/resultados.md</code>.
        </p>
      </div>
      {resultados.prompts.map((p) => (
        <Encargo key={p.id} {...p} />
      ))}
    </div>
  );
}

const meta = {
  title: "Datos/Evals",
  component: Evals,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Evals>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Los resultados de los evals, leídos de evals/resultados.json. La prueba comprueba que
 * salen los cuatro encargos, también los que no se han pasado, y que Tab no se para en la
 * página, porque no tiene nada que se pulse.
 */
export const Pagina: Story = {
  name: "Resultados",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(
      resultados.prompts.length,
    );
    await expect(canvas.getAllByRole("img")).toHaveLength(
      resultados.prompts.length * 2,
    );
    const sinPasar = resultados.prompts.filter(
      (p) =>
        !resultados.before
          .concat(resultados.after)
          .some((i) => i.prompt === p.id),
    );
    await expect(canvas.queryAllByText("Sin pasar")).toHaveLength(
      sinPasar.length,
    );
    await userEvent.tab();
    await expect(canvasElement.contains(document.activeElement)).toBe(false);
  },
};
