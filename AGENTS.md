# AGENTS.md

Manual de trabajo para este repositorio. Léelo antes de cada tarea.

## Qué es

**Prisma** es el design system de **FullHealth**, una app de salud: los fundamentos visuales, los componentes y los patrones con los que se construye. Qué es FullHealth y qué cubre Prisma está en el [README](README.md) y en el [ADR-001](docs/adr/001-alcance.md).

## Tecnología

- **React con TypeScript**, sobre **Vite**. **Tailwind CSS v4** para los estilos. **Storybook** para ver y probar los componentes, y **Vitest** para sus tests de lógica.
- **Tabler Icons** para los iconos. No uses otras librerías de iconos.
- **Imports de componentes:** siempre con el alias `@/components` (`import { Button } from '@/components'`), también dentro de `src/components/`. Nunca con rutas relativas como `'./Button'` o `'../components'`.
- **Ninguna librería de componentes ni de gráficos** (nada de MUI, Chakra, shadcn/ui, Radix, Headless UI ni similares). Todo se crea desde cero en este repositorio.

## Antes de escribir código

1. **Usa las skills que existan** (`.claude/skills/`) para la tarea, en vez de hacerla a mano.
2. **Lee el contrato** (`contracts/`) de cada componente que vayas a usar o cambiar.
3. **Usa los nombres de `docs/prop-map.md`** para las props y los valores de `variant`.
4. **Pasa la lista de revisión** de cada regla de `docs/accesibilidad.md`.
5. **Antes de crear un componente, busca uno parecido** en `docs/componentes.md`. Si hace la misma función, añade una variante o una prop al que existe; si hace otra, aunque se parezca, crea uno nuevo (un acordeón no es un desplegable).
6. **Un componente nuevo va en este orden:** primero su contrato y sus tokens de componente, y después el código, su historia de Storybook y su test. Se exporta en `src/components/index.ts` con sus tipos.

## Reglas críticas

1. **Sin valores escritos a mano.** Ni colores de la paleta de Tailwind, ni colores hex, ni valores entre corchetes (`[80%]`, `[13px]`). Los componentes usan solo las clases de sus tokens (`docs/tokens.md`); las pantallas, solo componentes y clases de colocación (ADR-001, P2).
2. **Solo nombres del prop map.** Cada prop y cada valor de `variant` está en `docs/prop-map.md`, y ninguno es de sus prohibidos.
3. **Cada componente tiene contrato** en `contracts/`, que cumple `contracts/contract.schema.json`, y todos sus tokens existen en `tokens/tokens.json`.
4. **Accesibilidad según `docs/accesibilidad.md`:** `npm run contrast` sin parejas que fallen, su historia **Teclado** de Storybook pasa y el panel **Accessibility** no marca fallos, en modo claro y oscuro.
5. **Tokens y Figma sin diferencias** (ADR-003). `figma/variables.json` tiene una variable por cada token de `tokens/tokens.json` (menos breakpoints y sombras), con el mismo nombre, y su `commit` es el último que cambió `tokens.json`; lo que Figma no puede guardar está en `limitations`. Si no coinciden, se pasa la skill `tokens-to-figma`: nunca se cambian los tokens para que encajen con Figma.

## Reglas de uso

Las de cada componente están en `guidelines` y `content` de su contrato (`contracts/`); las de los tokens, en «Reglas de uso» de `tokens/README.md`.

## Antes de terminar

Todo lo nuevo, sea un componente, una pantalla o un prototipo, cumple esto antes de darlo por terminado:

- Usa **solo componentes de Prisma**: nada copiado ni inventado en la pantalla.
- Usa **solo tokens y nombres del prop map** (las reglas críticas).
- Cumple las **cuatro reglas** de `docs/accesibilidad.md`.
- Pasan `npm run tokens -- --check`, `npm run figma-map -- --check`, `npm run build` y `npm test`, y también `npm run lint`, `npm run build-storybook` y `npm run checks`, que comprueba las cinco reglas críticas.

## Permisos

- **Claude decide** (lo hace solo): crear la rama; escribir y cambiar código, historias, tests y documentación dentro de estas reglas; usar los tokens y componentes que ya existen; regenerar los archivos generados; ejecutar los comandos; abrir la PR.
- **Una persona decide** (Claude lo propone, en la PR o preguntando antes, y espera a que se apruebe): un token nuevo, crear o cambiar un contrato, y fusionar a `main`. Según los ADR, también un nombre nuevo en `docs/prop-map.md` (ADR-002) y un ADR nuevo.

## Cómo trabajamos

- **Idioma:** todo en español: las respuestas, los mensajes de commit, las PR y la documentación.
- **Ramas y PR:** cada cambio va en su propia rama y se propone con una pull request. No subas nada directamente a `main`.
- **Explicaciones sin jerga:** explica qué has cambiado y por qué con palabras sencillas, como si lo contaras a alguien que no programa. Si un término técnico es imprescindible, explícalo en una frase.
- **Dependencias:** si cambias `package.json`, actualiza también `package-lock.json` (con `npm install`) e incluye los dos en la misma PR.
- **Tests:** cada componente tiene su test de lógica al lado, con su mismo nombre (`Button.test.tsx`), que prueba cada prop y cada estado de su contrato. El teclado y la accesibilidad se prueban en Storybook.
- **Tokens:** si cambias `tokens/tokens.json`, sigue «Después de cambiar `tokens.json`» de `tokens/README.md` e incluye en la misma PR los archivos generados, que no se editan a mano.

## Dónde está cada cosa

- `src/components/`: los componentes, con su historia (`.stories.tsx`) y su test (`.test.tsx`); `index.ts` es lo que se importa con `@/components`.
- `src/screens/`: pantallas de prueba; cada archivo sale en el menú de la app.
- `src/stories/`: las páginas de Storybook de fundamentos y tokens, las de Datos (`src/stories/datos/`: Evals, Estado de componentes, Salud del DS, Accesibilidad, Figma, Preparación para IA y Uso), y la ayuda de las pruebas de teclado.
- `src/styles/`: el CSS de los tokens (generado).
- `contracts/`: un contrato por componente, y el esquema que tienen que cumplir.
- `tokens/tokens.json`: todos los tokens; `tokens/README.md`: cómo se crea, se nombra y se usa un token; `tokens/contrast-pairs.json`: qué parejas de color y fondo se comprueban.
- `figma/variables.json`: lo que la skill `tokens-to-figma` ha pasado a Figma, con la fecha y el commit (generado); `figma/reglas.json`: cómo pasa cada prop a una propiedad de Figma; `figma/components.json`: los componentes que la skill `components-to-figma` ha pasado a Figma (generado).
- `scripts/`: lo que ejecutan `npm run tokens`, `npm run contrast`, `npm run figma-map` y `npm run checks`; sus cinco checks están en `scripts/checks/`, con las clases de colocación permitidas en `colocacion.json`, los hallazgos de la auditoría en `auditoria.json` y el cálculo de las métricas de las páginas Datos en `metricas.mjs`.
- `docs/adr/`: las decisiones (ADR).
- `docs/prop-map.md`: los nombres de las props y de los valores de `variant`.
- `docs/accesibilidad.md`: las cuatro reglas de accesibilidad.
- `docs/componentes.md`: el estado de cada componente, y `metrics/metrics.json`, el histórico por fecha que leen las páginas Datos (generados por `npm run checks`).
- `docs/tokens.md`, `docs/contraste.md`, `docs/figma-map.md` y `docs/relaciones.json`: cada token con su variable CSS y su clase, el contraste de cada pareja, la propiedad de Figma de cada prop, y qué componentes usa cada uno, quién lo usa y qué tokens usa (generados).
- `docs/audit.md`: la auditoría de antes de las reglas, de donde salen los errores típicos; `docs/auditoria.md`, la del uso de Prisma, que escribe la skill `ds-audit`.
- `.github/workflows/`: publica Storybook en GitHub Pages al fusionar en `main` (`storybook.yml`) y pasa las comprobaciones en cada PR (`checks.yml`).
- `vite.config.ts`: la configuración de Vite, del alias `@` y de los tests.
- `evals/`: los encargos de prueba y sus resultados, para medir cuántas veces acierta Claude con Prisma. **Solo se lee para corregir un intento, nunca al construir.**
- `.claude/skills/`: las skills, instrucciones paso a paso para tareas que se repiten (como `tokens-to-figma`, que pasa los tokens a Figma).

## Comandos

- `npm run dev`: arranca la app en http://localhost:3000.
- `npm run build`: comprueba los tipos y compila la app; `npm run preview` abre la app compilada.
- `npm run lint`: revisa el código con ESLint.
- `npm test`: ejecuta los tests de lógica.
- `npm run storybook`: arranca Storybook en http://localhost:6006; `npm run build-storybook` lo compila.
- `npm run tokens`: genera el CSS y `docs/tokens.md` desde `tokens.json`. Con `-- --check`, solo comprueba que están al día.
- `npm run contrast`: comprueba el contraste y escribe `docs/contraste.md`. `npm run figma-map` escribe `docs/figma-map.md` (con `-- --check`, solo comprueba). `npm run checks` pasa los cinco checks de las reglas críticas, calcula el estado de cada componente (ADR-004) y escribe `docs/componentes.md`, `docs/relaciones.json` y `metrics/metrics.json`. Con `-- --check`, no escribe y falla si no están al día.

## Errores típicos

1. **Copiar un componente en una pantalla** porque no encaja (como CardHeader con su `h3` fijo). Amplía el componente: la copia no recibe sus arreglos.
2. **Crear piezas dentro de una pantalla**, como una burbuja de mensaje o un estado vacío. Créalas como componente.
3. **Escribir valores a mano**, como `max-w-[80%]` o un icono de 28 px que no está en `icon-size`.
4. **Usar varios tonos para un mismo significado**, como tres rojos para el error. Un significado, un token.
5. **Elegir una variante por cómo se ve**, como Card `filled` para destacar o `ghost` para una acción que borra algo.
6. **Desordenar los títulos**, como un `h2` más grande que el `h1`.
7. **Copiar el anillo de foco a mano** en vez de usar las utilidades `focus-ring-*`.
8. **Cambiar el aspecto de un componente con `className`**: cuál gana depende del orden interno de Tailwind. Si falta una variante, se pide a Prisma.

## Mantenimiento

- Cuando crees o cambies algo, actualiza en la misma PR su propio archivo: el contrato, los tokens, la skill o el ADR. `docs/componentes.md` no se edita a mano: se pone al día con `npm run checks`.
- En AGENTS.md solo se añade una línea en «Dónde está cada cosa» si hay un archivo nuevo, y una fila en «Decisiones» si hay un ADR nuevo. Nunca se copia aquí lo que ya está en otro archivo.

## Decisiones

Las decisiones del design system se escriben como ADR, documentos cortos que explican qué se decidió y por qué. Viven en [`docs/adr/`](docs/adr/).

- **Léelas antes de proponer cualquier cambio** que afecte al alcance de Prisma o a sus principios.
- **Nunca las contradigas sin escribir un ADR nuevo** que explique el cambio y por qué. Si una tarea pide algo que choca con un ADR, avisa antes de hacerlo.

| ADR | Qué decide |
|---|---|
| [ADR-001 · Alcance y principios](docs/adr/001-alcance.md) | Qué productos cubre Prisma, su color de marca y los cinco principios que debe cumplir todo lo que entre en él. |
| [ADR-002 · Nombres de props y variantes](docs/adr/002-api.md) | Cómo se eligen los nombres de las props y de los valores de `variant`, y quién aprueba uno nuevo. Los nombres están en `docs/prop-map.md`. |
| [ADR-003 · Fuente de verdad](docs/adr/003-fuente-de-verdad.md) | Que los tokens y los contratos mandan, que Figma y Storybook son reflejos, y que si no coinciden se actualiza el reflejo, no los tokens. |
| [ADR-004 · Estado de los componentes](docs/adr/004-estado-de-componentes.md) | Que el estado de cada componente (draft, beta o stable) se calcula con cinco criterios y Figma, nunca se edita a mano, y que deprecated es el único que se pone a mano. |
