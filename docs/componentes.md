# Estado de los componentes

> **Archivo generado** por `scripts/checks.mjs` (`npm run checks`). No lo edites a mano: el estado de cada componente se calcula con los criterios del [ADR-004](adr/004-estado-de-componentes.md). Si un estado no es el que esperabas, arregla el componente y vuelve a ejecutar `npm run checks`.

11 componentes: 3 stable, 2 beta, 6 draft y 0 deprecated.

| Componente | Estado | 1 · Contrato | 2 · Historias y test | 3 · Solo tokens | 4 · Accesibilidad | 5 · Evals | Figma |
|---|---|---|---|---|---|---|---|
| [Badge](../src/components/Badge.tsx) | **beta** | ✅ | ✅ | ✅ | ✅ | — (no cuenta) | [❌](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=22-90) |
| [Button](../src/components/Button.tsx) | **draft** | ✅ | ✅ | ✅ | ✅ | ❌ | [❌](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=4-2) |
| [Card](../src/components/Card.tsx) | **draft** | ✅ | ✅ | ✅ | ✅ | ❌ | [❌](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=26-2563) |
| [Conversation](../src/components/Conversation.tsx) | **beta** | ✅ | ✅ | ✅ | ✅ | — (no cuenta) | [❌](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=27-6912) |
| [Dialog](../src/components/Dialog.tsx) | **draft** | ✅ | ✅ | ✅ | ✅ | ❌ | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=27-6198) |
| [EmptyState](../src/components/EmptyState.tsx) | **stable** | ✅ | ✅ | ✅ | ✅ | — (no cuenta) | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=27-6866) |
| [Input](../src/components/Input.tsx) | **draft** | ✅ | ✅ | ✅ | ✅ | ❌ | [❌](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=23-256) |
| [PageHeader](../src/components/PageHeader.tsx) | **stable** | ✅ | ✅ | ✅ | ✅ | — (no cuenta) | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=27-6846) |
| [Switch](../src/components/Switch.tsx) | **draft** | ✅ | ✅ | ✅ | ✅ | ❌ | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=6-881) |
| [Textarea](../src/components/Textarea.tsx) | **stable** | ✅ | ✅ | ✅ | ✅ | — (no cuenta) | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=26-2442) |
| [Toast](../src/components/Toast.tsx) | **draft** | ✅ | ✅ | ✅ | ✅ | ❌ | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=27-6249) |

- **draft:** existe, pero falla algún criterio. **beta:** cumple los cinco criterios y se puede usar en cualquier pantalla. **stable:** es beta y además está en Figma, igual que en el código. **deprecated:** ya no se usa en pantallas nuevas; es el único estado que se pone a mano, en el contrato.
- **5 · Evals:** «— (no cuenta)» quiere decir que ningún eval de `evals/prompts/` usa el componente (ninguno enlaza a su contrato en su checklist).
- La página **Datos/Estado de componentes** de Storybook enseña esta misma tabla, con lo que falta al pasar el ratón.

## Qué le falta a cada componente

### Badge

- **Figma:** Figma tiene la versión del commit 3610853, pero su código, su contrato o su historia cambiaron después, en 23104ac. Pasa la skill components-to-figma.

### Button

- **5 · Evals:** El eval 02-perfil lo usa y tiene 0 de 5 intentos de main revisados.
- **Figma:** Figma tiene la versión del commit 3610853, pero su código, su contrato o su historia cambiaron después, en 23104ac. Pasa la skill components-to-figma.

### Card

- **5 · Evals:** El eval 01-recordatorios lo usa y tiene 0 de 5 intentos de main revisados.
- **5 · Evals:** El eval 02-perfil lo usa y tiene 0 de 5 intentos de main revisados.
- **Figma:** Figma tiene la versión del commit 3b096b7, pero su código, su contrato o su historia cambiaron después, en 23104ac. Pasa la skill components-to-figma.

### Conversation

- **Figma:** Figma tiene la versión del commit 83ffb8b, pero su código, su contrato o su historia cambiaron después, en 23104ac. Pasa la skill components-to-figma.

### Dialog

- **5 · Evals:** El eval 04-conocer-el-ds lo usa y tiene 0 de 5 intentos de main revisados.

### EmptyState

No le falta nada.

### Input

- **5 · Evals:** El eval 02-perfil lo usa y tiene 0 de 5 intentos de main revisados.
- **Figma:** Figma tiene la versión del commit 3610853, pero su código, su contrato o su historia cambiaron después, en 23104ac. Pasa la skill components-to-figma.

### PageHeader

No le falta nada.

### Switch

- **5 · Evals:** El eval 01-recordatorios lo usa y tiene 0 de 5 intentos de main revisados.

### Textarea

No le falta nada.

### Toast

- **5 · Evals:** El eval 04-conocer-el-ds lo usa y tiene 0 de 5 intentos de main revisados.

## Los criterios

Están en el [ADR-004](adr/004-estado-de-componentes.md). Así los comprueba `npm run checks`:

1. **Contrato:** el check `contracts` no tiene fallos del componente. Su contrato cumple `contracts/contract.schema.json`, sus props propias están en el código y al revés, con los mismos valores fijos y por defecto, sus tokens existen, está exportado en `src/components/index.ts` y tiene su test.
2. **Historias y test:** cada valor de `variant` y `size` del contrato y cada estado de `states` sale en su archivo de historias, y tiene su historia **Teclado**, que enseña el foco. Los estados `hover`, `active`, `placeholder-shown` y `visited` los pone el navegador al usar el componente y no se pueden fijar en una historia, así que no se comprueban. Su test de lógica existe y pasa con Vitest.
3. **Solo tokens:** el check `raw-values` no tiene fallos del componente: cada clase sale de un token de componente o es de colocación (la lista de abajo), y ninguna empieza por `dark:`.
4. **Accesibilidad:** `npm run contrast` no tiene parejas que fallen, y el check `accesibilidad` no tiene fallos del componente: todas sus historias pasan su prueba y el complemento de accesibilidad, en modo claro y oscuro, cada botón, campo, enlace e interruptor de sus historias mide al menos 44 × 44 px, contando su etiqueta, y tiene su historia **Teclado**.
5. **Evals:** cada eval que enlaza a su contrato tiene revisados los 5 intentos de `main` (`runsPerPrompt`), y aciertan todos. Un eval que todavía no se ha pasado no acierta.
- **Figma:** está en `figma/components.json`, el check `drift` no tiene fallos del componente (sus propiedades son las de `docs/figma-map.md`), y su `commit` es el último que cambió su código, su contrato o su historia.

## Los checks

| Check | Resultado |
|---|---|
| `raw-values` | ✅ pasa |
| `prop-map` | ✅ pasa |
| `contracts` | ✅ pasa |
| `accesibilidad` | ✅ pasa |
| `drift` | ✅ pasa |

## Clases de colocación

Las clases de Tailwind que no salen de un token y que se pueden usar igualmente, porque no ponen ningún valor visual. Las usan los componentes y, en las pantallas, cualquier elemento: una pantalla solo puede llevar estas clases y las de espaciado de los tokens. Están en `scripts/checks/colocacion.json`: una clase nueva se añade allí, con su motivo, en la misma PR que la usa.

| Clases | Para qué |
|---|---|
| `^(flex\|inline-flex\|grid\|inline-grid\|block\|inline-block\|inline\|hidden\|contents)$` | Cómo se reparte el contenido. |
| `^flex-(1\|auto\|none\|initial\|col\|row\|col-reverse\|row-reverse\|wrap\|nowrap)$` | Cómo crece y en qué dirección va un contenedor flex. |
| `^(items\|justify\|self\|content\|place-items\|place-content\|place-self)-(start\|end\|center\|stretch\|baseline\|between\|around\|evenly\|normal)$` | Cómo se alinea el contenido. |
| `^(shrink\|grow)(-0)?$` | Si un elemento se encoge o crece dentro de un contenedor flex. |
| `^(w\|h\|min-w\|min-h\|max-w\|max-h)-(full\|auto\|fit\|min\|max\|screen\|dvh\|0)$` | Anchos y altos relativos al contenedor o a la pantalla, sin un valor fijo. |
| `^(w\|min-w\|max-w)-(3xs\|2xs\|xs\|sm\|md\|lg\|xl\|2xl\|3xl\|4xl\|5xl\|6xl\|7xl\|prose)$` | Anchos de la escala de contenedores de Tailwind, como el ancho del diálogo (w-lg) o el máximo del aviso (max-w-sm). Prisma no tiene tokens de ancho. |
| `^(w\|h\|min-w\|max-w\|basis)-\d+/\d+$` | Una fracción del contenedor, como max-w-4/5 para que una burbuja no ocupe todo el ancho. No es un valor fijo. |
| `^(m\|mx\|my\|ms\|me\|mt\|mb\|ml\|mr)-auto$` | Un margen automático, para centrar un elemento o empujarlo a un lado. |
| `^border-(x\|y\|t\|b\|l\|r\|s\|e)-0$` | Quita el borde de un lado, para que una línea de separación solo se vea en uno, como la de debajo de PageHeader. El grosor y el color salen de los tokens. |
| `^(relative\|absolute\|fixed\|sticky\|static)$` | Cómo se posiciona un elemento. |
| `^inset-0$` | Un elemento posicionado que ocupa todo su contenedor. |
| `^(order-first\|order-last\|order-none)$` | El orden de un elemento dentro de su contenedor. |
| `^(overflow\|overflow-x\|overflow-y)-(auto\|hidden\|visible\|clip)$` | Qué pasa con el contenido que no cabe. |
| `^sr-only$` | Texto que solo lee el lector de pantalla. |
| `basis-24` | El ancho mínimo del encabezado de CardHeader antes de que su etiqueta baje de línea. |
| `h-lh` | La caja del icono de un botón sin texto, que mide una línea de texto. |
| `aspect-square` | Un botón sin texto es tan ancho como alto. |
| `resize-y` | El área de texto solo crece hacia abajo. |
| `appearance-none` | Quita el aspecto de casilla del navegador (Switch). |
| `group` | El interruptor cambia al pasar por el texto (Switch). |
| `peer` | El círculo sigue al interruptor (Switch). |
| `pointer-events-none` | Un icono o un círculo que no recibe el clic: el clic va al campo o al interruptor. |
| `cursor-not-allowed` | El cursor de un elemento desactivado. |
| `transition-colors` | El color cambia con una transición, sin un valor propio. |
| `transition-transform` | El círculo del interruptor se mueve con una transición. |
| `outline-none` | Quita el contorno del navegador en un campo que pinta su propio anillo de foco en el contenedor. |
| `bg-transparent` | Sin fondo: el fondo lo pone el contenedor. |
| `border-transparent` | Un borde invisible que mantiene el mismo alto en todas las variantes de Button. |
| `text-center` | El texto de un botón va centrado. |
| `whitespace-nowrap` | Una etiqueta no parte su texto en líneas (Badge). |
| `wrap-anywhere` | Una palabra muy larga se parte para no salirse de la tarjeta (Card). |
| `hyphens-auto` | Las palabras largas se parten con guion (Card). |
| `min-w-0` | Deja que un elemento flex se encoja y su texto se parta. |
| `whitespace-pre-wrap` | Respeta los saltos de línea de un texto que escribe la persona, como un mensaje. |
