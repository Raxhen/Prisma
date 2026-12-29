# ADR-004 · Estado de los componentes

## Estado

**Propuesto** · 29 de diciembre de 2026 · Creado por **Raxhen**

Completa el [ADR-001](001-alcance.md), el [ADR-002](002-api.md) y el [ADR-003](003-fuente-de-verdad.md): no cambia nada de ellos.

## Contexto

`docs/componentes.md` dice cómo está cada componente: si tiene historias de Storybook, si usa solo tokens, si pasa el teclado y la accesibilidad, si tiene contrato y tests, y si está en Figma. Hoy esa tabla **se rellena a mano** en cada PR.

Eso tiene tres problemas:

- **Se puede quedar atrasada.** Si un componente cambia y nadie toca la tabla, sigue diciendo ✅ aunque ya no sea verdad.
- **Depende de quien la rellena.** Una persona o un agente de IA puede poner ✅ sin haberlo comprobado.
- **No dice si un componente está listo para usarse.** Tiene una columna por criterio, pero no un estado que resuma si se puede usar en una pantalla, o si además está en Figma.

Desde que existen los evals (`evals/`), hay además una prueba más: si Claude, con las reglas de Prisma, usa bien el componente cuando se le pide una pantalla.

## Decisión

### 1. El estado se calcula, nunca se edita a mano

Cada componente de `src/components/` tiene uno de estos cuatro estados: **draft**, **beta**, **stable** o **deprecated**.

- **draft**, **beta** y **stable** se calculan con los criterios de este ADR, a partir de lo que hay en el repositorio. Nadie los escribe.
- **deprecated** es el único estado que se pone a mano (punto 5).

Si el estado calculado no es el que se esperaba, se arregla el componente, nunca el estado.

### 2. draft: existe, pero falla algún criterio

Un componente es **draft** si está en `src/components/` y no cumple alguno de los cinco criterios de beta. Es el estado de un componente recién empezado, y también el de uno que cumplía y ha dejado de cumplir.

### 3. beta: cumple los cinco criterios

| #   | Criterio                                                                       | Cómo se comprueba                                                                                                                                                                                                                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Contrato completo, y el código coincide con él.**                            | El componente tiene su contrato en `contracts/`, que cumple `contracts/contract.schema.json`, y todos sus tokens existen en `tokens/tokens.json`. Las props del tipo `<Componente>Props` del código son las del contrato, con sus mismos valores de `variant` y `size` y sus mismos valores por defecto.                                                                                |
| 2   | **Historias de Storybook de todas sus variantes y estados, y test de lógica.** | Cada valor de `variant` y de `size` del contrato, y cada estado de `states`, sale en al menos una historia de `<Componente>.stories.tsx`. Existe su historia **Teclado**. Existe `<Componente>.test.tsx` y pasa con `npm test`.                                                                                                                                                         |
| 3   | **Solo tokens, sin valores escritos a mano.**                                  | El código del componente no tiene colores de la paleta de Tailwind, ni sus escalas de texto, espaciado, radio, borde o sombra, ni colores hex, ni valores entre corchetes. Solo usa las clases de sus tokens (`docs/tokens.md`) y las clases de colocación de `docs/componentes.md`.                                                                                                    |
| 4   | **Accesibilidad según `docs/accesibilidad.md`.**                               | Pasa las cuatro reglas: `npm run contrast` sin parejas que fallen, su historia **Teclado** pasa, y el panel **Accessibility** no marca fallos en ninguna de sus historias, en modo claro y oscuro.                                                                                                                                                                                      |
| 5   | **Si algún eval lo usa, ese eval acierta.**                                    | Un eval usa un componente si el checklist de su archivo de `evals/prompts/` enlaza al contrato del componente. Ese eval acierta si en `evals/resultados.json` su bloque `after` tiene revisados por una persona los `runsPerPrompt` intentos, y todos aciertan. Un eval que lo usa y todavía no se ha pasado o revisado no acierta. **Si ningún eval lo usa, este criterio no cuenta.** |

Un componente beta se puede usar en cualquier pantalla.

### 4. stable: beta, y además en Figma y alineado con el código

Un componente es **stable** si es beta y además:

- está en `figma/components.json`, pasado con la skill `components-to-figma`;
- sus propiedades en `figma/components.json` son las de `docs/figma-map.md`;
- y el `commit` de su entrada en `figma/components.json` es el último que cambió su código, su contrato o su historia.

**Si el código cambia y Figma no, vuelve a beta.** Pasa lo mismo si cambia su contrato o su historia. Vuelve a ser stable cuando se pasa otra vez `components-to-figma`. Es la misma regla que el ADR-003 usa para los tokens: Figma es un reflejo, y un reflejo atrasado no cuenta.

Si un componente deja de ser beta, también deja de ser stable, esté o no en Figma.

### 5. deprecated: el único que se pone a mano

Un componente es **deprecated** cuando ya no se debe usar en pantallas nuevas, aunque cumpla todo lo demás. Por ejemplo, porque otro componente hace lo mismo mejor.

- **Se apunta en su contrato,** con la fecha, el motivo y qué componente se usa en su lugar.
- **Lo decide una persona,** como cualquier cambio de contrato (AGENTS.md, Permisos).
- **Manda sobre el estado calculado:** un componente deprecated lo es aunque cumpla los criterios de stable.

### 6. Dónde se ve

`docs/componentes.md` pasa a ser **un archivo generado**, como `docs/tokens.md`: lo escribe un script a partir del repositorio, con el estado de cada componente y si cumple cada criterio. No se edita a mano. Su versión `--check` solo comprueba que está al día, y se pasa antes de terminar, igual que `npm run tokens -- --check`.

La página **Status** de Storybook lee ese archivo, así que enseña siempre lo mismo.

## Consecuencias

### Lo que ganamos

- **Una sola verdad sobre el estado:** sale del repositorio, nunca de lo que alguien escribe.
- **El estado no se queda atrasado:** si un componente deja de cumplir un criterio, baja de estado solo.
- **Se sabe si se puede usar:** beta quiere decir que se puede usar en una pantalla, y stable, que además el equipo de diseño tiene lo mismo en Figma.
- **Los evals cuentan:** un componente que Claude no usa bien con las reglas de Prisma no llega a beta, aunque su código esté bien.

### Lo que cuesta

- **Hay que escribir el script** que calcula el estado y genera `docs/componentes.md`. Hasta que exista, la tabla sigue a mano, y este ADR dice cómo hay que rellenarla.
- **Hay que añadir `deprecated` al esquema de los contratos,** `contracts/contract.schema.json`. Es un cambio de contrato, y lo aprueba una persona.
- **Algunos criterios necesitan Storybook en marcha:** la historia **Teclado** y el panel **Accessibility** se comprueban en un navegador, así que el script tiene que ejecutar Storybook, o leer el resultado de una ejecución.
- **Los evals pesan mucho:** un componente que usa un eval sin pasar se queda en draft hasta que se pase. Con los resultados de hoy, solo `03-cancelar-cita` está pasado y revisado, así que Badge y Textarea, que no usa ningún eval, podrían ser beta, y Button, Card, Dialog, Input, Switch y Toast se quedarían en draft hasta que se pasen 01, 02 y 04.
- **Cambiar un componente obliga a volver a pasar Figma** para que siga siendo stable.
- **Cuando exista el script,** hay que cambiar en AGENTS.md la línea de «Mantenimiento» que pide actualizar `docs/componentes.md` a mano.
