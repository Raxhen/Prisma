---
name: components-to-figma
description: Pasa un componente de Prisma del código a Figma, o lo pone al día, con el conector de Figma que esté conectado (el MCP de Figma o figma-cli). Lo dibuja en su propia página, con las propiedades de docs/figma-map.md, el aspecto de su historia principal de Storybook y sus variantes en una cuadrícula con etiquetas, y escribe figma/components.json. Úsala cuando un componente esté en el código y falte en Figma, o cuando cambie su contrato o su historia. Requiere tokens-to-figma e icons-to-figma ya ejecutadas. No sirve para crear el contrato ni para pasar los tokens o los iconos.
---

# components-to-figma

## Alcance

- **Pinta en Figma un componente** que ya existe en el código.
- **Dos fuentes, que la skill no cambia:**
  - **Las propiedades** (nombres, tipos, valores y orden) las decide `docs/figma-map.md`.
  - **Cómo se ve** (el contenido, los iconos y qué está visible por defecto) lo decide su **historia principal** de Storybook, `Playground`: las `args` del `meta` junto con las de esa historia.
- **Figma es un reflejo del código** (ADR-003): si no coinciden, se cambia Figma.
  - Si el mapa o la historia están mal, para y avisa.
  - Nunca los cambies para que encajen con Figma.
- **Requisitos:**
  - `tokens-to-figma` e `icons-to-figma` ya ejecutadas;
  - en Figma, los componentes que lleva dentro (`composedOf` del contrato).
- **No cubre crear el contrato,** que es cosa de la skill `ds-component-creator`, ni crear tokens o iconos. Si falta un token, para y avisa: un token nuevo lo decide una persona (AGENTS.md, Permisos).
- **Conector:** usa el que esté conectado, como en `tokens-to-figma`:
  - **figma-cli:** `figma-cli eval --file <script.js>`, después de comprobar la conexión con `figma-cli daemon status`;
  - **el MCP de Figma**, si puede ejecutar código en el archivo.

## Archivos que lee

- **`docs/figma-map.md`:** las propiedades de Figma del componente, en orden, y los nombres de sus capas. Antes de leerlo, ejecuta `npm run figma-map` para que esté al día.
- **`contracts/<componente>.json`, el contrato:**
  - `composedOf`, lo que lleva dentro;
  - `anatomy`, sus partes;
  - `states.authored`, los estados que pone una prop;
  - `tokens`, sus tokens de componente.
- **`src/components/<Componente>.stories.tsx`, sus historias:**
  - `Playground` es la principal;
  - las demás, para el texto o el contenido de una variante concreta.
- **`figma/variables.json`:** el nombre y el `id` de cada variable en Figma, y los estilos de texto y de sombra que existen.
- **`figma/components.json`:** los componentes que ya están en Figma, con su clave. Si no existe, todavía no hay ninguno.
- **`tokens/tokens.json`:** a qué semántico apunta cada token de componente, para saber qué estilo de texto le toca.

## Antes de dibujar

1. **Comprueba lo que lleva dentro.**
   - Si el contrato tiene `composedOf`, mira en `figma/components.json` que esos componentes ya están en Figma.
   - Si falta alguno, **para y di cuál** hay que pasar antes.
   - Nunca se dibuja a mano un componente que ya existe.
   - **Las piezas del mismo archivo**, como CardHeader y CardFooter de Card, no tienen contrato propio: sus props están en el contrato del componente, con su nombre delante («CardHeader: …»). Se dibujan en esta misma pasada, como componentes de la misma página, antes que el componente principal.
2. **Mira el modelo.**
   - Arranca Storybook (`npm run storybook`).
   - Abre la historia principal, en `http://localhost:6006/?path=/story/componentes-<componente>--playground`, y haz una captura. Si puedes, usa un navegador automático como Playwright; si no, pide la captura a la persona.
   - El componente en Figma tiene que **verse igual**.
3. **Comprueba los tokens.** Mira en `figma/variables.json` que cada token del contrato tiene su variable en Figma.
   - Si falta alguna, para y pasa antes `tokens-to-figma`, que actualiza `figma/variables.json`.
   - Nunca se crea una variable a mano.

## Pasos

1. **Todo lo que se crea en Figma va en inglés:** páginas, marcos, capas, propiedades, valores y etiquetas. Solo el **contenido de ejemplo**, los textos que salen de las historias, va en el idioma de la historia.

2. **Crea la página** con el nombre del componente (`Button`), o úsala si ya existe. Cada componente va en su propia página.

3. **Las propiedades, exactamente como dice el mapa:** los mismos nombres, tipos, valores y orden.
   - Ninguna más.
   - La única que solo existe en Figma es `state`, y solo si el mapa la tiene.

4. **Los valores por defecto y el contenido de ejemplo salen de la historia principal.** Son los valores por defecto de cada propiedad, los textos, los iconos y lo que va en `children` o en `footer`.
   - Nunca se inventan.
   - Si una variante necesita otro texto, sale de su propia historia. Por ejemplo, el de `Desactivado` para `disabled: true`.
   - **Booleanas que enseñan u ocultan algo** (`hint.`, `iconStart.`): por defecto están en `true` si la historia principal lo pasa, y en `false` si no.

5. **Lo que lleva dentro otro componente es una instancia de ese componente,** con sus propiedades puestas como en el código. Por ejemplo, el botón de cerrar o los botones de un `footer`.

6. **Las capas se llaman como las partes de `anatomy`**, en inglés y en camelCase, como las props: `container`, `iconStart`, `label`. Están en «Capas» del mapa.

7. **Los iconos son instancias de la página Icons.**
   - La propiedad `INSTANCE_SWAP` apunta a ellos.
   - Su valor por defecto es el icono de la historia principal.
   - Si falta un icono, di cuál y añádelo con la skill `icons-to-figma` antes de seguir.

8. **Los textos usan el estilo de texto de su token.**
   - Mira a qué semántico apunta el `font-size` de su token de componente. Por ejemplo, `component.button.font-size.sm` → `semantic.font-size.label` → el estilo `label`.
   - Usa ese estilo si sus cuatro campos (familia, tamaño, peso y altura de línea) coinciden con los tokens del componente.
   - **Si no coinciden,** usa su estilo de texto de componente, que crea `tokens-to-figma` (paso 7). Por ejemplo, Button `md` → `button/md`.
   - Si ese estilo todavía no existe en Figma, **para** y pasa antes `tokens-to-figma`. Nunca se crea un estilo a mano, ni se dejan variables sueltas.

9. **Ningún valor suelto.**
   - Los colores, los espacios, los radios, las sombras y los grosores de borde se enlazan a sus variables, o al estilo de sombra.
   - Solo las medidas propias del componente que no tienen token, como el ancho de un diálogo, se escriben como número. En el código tampoco tienen token: son clases de colocación de `docs/componentes.md`.

10. **Usa auto layout** en el componente y en cada una de sus capas que agrupan otras.

## Las variantes, en una cuadrícula

La misma forma sirve para cualquier componente.

### El marco

- **Todo va dentro de un único marco blanco**, con esquinas redondeadas y margen por dentro, que se llama como el componente (`Button`).
- **Dentro, de arriba abajo:**
  - el nombre del componente como título grande en negrita, en la capa `Title`, sin descripción;
  - una línea fina gris de lado a lado, en la capa `Divider`;
  - y debajo, la cuadrícula.
- **Nada queda fuera del marco.**
- **Si el componente no tiene variantes**, va un solo componente dentro del marco, sin cuadrícula.
- **Colores del marco:**
  - el fondo usa `color/background/neutral/default/rest`;
  - el título, `color/text/neutral/default/rest` y el estilo `heading`;
  - la línea, `color/border/neutral/default/rest`.
- **Lo lila** (las etiquetas, los corchetes y los separadores) son notas de la cuadrícula, no del componente. Prisma no tiene un token lila, así que usan el lila de Figma para los conjuntos de componentes, `#9747FF`. Es el único color escrito a mano, y nunca entra en el componente.

### Filas y columnas

**El component set es la propia cuadrícula:**
- las variantes van dentro, ordenadas en filas y columnas;
- las etiquetas van fuera del component set, pero dentro del marco.

**Las filas y las columnas se agrupan de la misma forma, en niveles, uno por propiedad:**

- **Filas:** las dos primeras propiedades `VARIANT` del mapa, en su orden, sin contar `state` ni las booleanas que son un estado del contrato.
  - La primera es el grupo de fuera y la segunda, el de dentro. Por ejemplo, `variant` agrupa `primary`, `secondary`, `ghost` y `error`, y dentro de cada una van `sm`, `md` y `lg`.
  - Si solo hay una, las filas tienen un nivel. Si no hay ninguna, hay una sola fila.
- **Columnas:**
  - Las demás propiedades `VARIANT` del mapa, en su orden. Cada una es un nivel de grupo, como `fullWidth`. Las booleanas que no son estados del contrato también son un nivel de grupo.
  - **El último nivel:**
    - primero, una columna por cada valor de `state`;
    - después, una columna por cada booleana que sea un estado del contrato (`states.authored`, como `disabled`, `isLoading` o `invalid`), en `true`, con `state` en su valor por defecto y las demás booleanas de estado en `false`.
  - Todos los grupos de un mismo nivel tienen las mismas columnas.
- **Las propiedades `TEXT`, `BOOLEAN` e `INSTANCE_SWAP` no crean filas ni columnas.** Todas las variantes las llevan en su valor por defecto.

### Etiquetas, corchetes y separadores

- **Etiquetas** (capas `Label`):
  - El nombre de la propiedad no aparece nunca solo, ni como título de un nivel ni de una fila o columna.
  - Cada etiqueta lleva solo el valor: «primary», «sm», «md», «hover».
  - **Si los valores son `false` y `true`**, la etiqueta lleva el nombre de la propiedad, dos puntos y el valor, porque solos no se entienden: «fullWidth: false», «disabled: true», «isLoading: true».
  - Son pequeñas, en lila y centradas con su fila, su columna o su grupo.
- **Corchetes** (capas `Bracket`): cada grupo tiene una línea lila en forma de corchete que abarca todo lo que contiene.
  - En las columnas es horizontal y va encima.
  - En las filas es vertical y va a la izquierda.
  - Su etiqueta va centrada junto al corchete.
- **Casillas:**
  - Cada variante va centrada en su casilla.
  - Las casillas de una misma columna tienen el mismo ancho, y las de una misma fila, el mismo alto.
  - Las de `fullWidth: true` son más anchas.
- **Separadores** (capas `Separator`): una línea discontinua lila separa cada casilla, en horizontal y en vertical.

## Al acabar

1. **Compara cada variante principal con su historia.**
   - Haz una captura de cada una en Figma (`exportAsync`) y ponla al lado de su historia de Storybook.
   - Si no se parecen en el contenido, el tamaño, el color, el texto o lo que se ve y lo que no, **arréglalo antes de seguir**.
2. **Revisa la cuadrícula.** Haz una captura y comprueba:
   - que el título y la línea están dentro del marco;
   - que no hay casillas vacías ni variantes fuera de su sitio;
   - que cada grupo tiene su corchete.
3. **Escribe `figma/components.json`.** Añade el componente, o ponlo al día si ya estaba, y no toques los demás:

   ```json
   {
     "figmaFile": "Prisma",
     "components": [
       {
         "name": "Button",
         "file": "src/components/Button.tsx",
         "contract": "contracts/button.json",
         "page": "Button",
         "key": "la clave del component set en Figma",
         "syncedAt": "2026-12-18T10:30:00Z",
         "commit": "el commit del contrato y la historia que se han pasado",
         "properties": [
           { "name": "variant", "type": "VARIANT", "values": ["primary", "secondary", "ghost", "error"], "default": "primary" },
           { "name": "children.", "type": "BOOLEAN", "default": true },
           { "name": "children", "type": "TEXT", "default": "Confirmar cita" }
         ]
       }
     ]
   }
   ```

   `properties` va en el orden del mapa y dice cómo han quedado en Figma: nombre, tipo, valores y valor por defecto.
4. **Si has tenido que pasar `tokens-to-figma`,** incluye `figma/variables.json` actualizado.
5. **Guarda el enlace a su página de Figma** en `url`, en su entrada de `figma/components.json`, y ejecuta `npm run checks`. Ese comando escribe la columna Figma de `docs/componentes.md`, con el enlace: ✅ si sus propiedades son las de `docs/figma-map.md` y su `commit` es el último que cambió su código, su contrato o su historia (ADR-004). `docs/componentes.md` no se edita a mano.
6. **Propón el resultado en una rama y una PR,** como cualquier cambio (AGENTS.md).

### Si algo no está resuelto

- **Si cambia cómo se ve el componente, para y pregunta.** Por ejemplo, un estado que el mapa no dice cómo dibujar, o un contenido que no sale en ninguna historia.
- **Si no cambia cómo se ve** (el orden de una etiqueta o un margen de la cuadrícula), decídelo tú y apúntalo en la PR, en una lista **«Decisiones que he tomado»**.

## Resultado

- **En Figma:** el componente en su propia página, dentro de su marco, con su cuadrícula de variantes.
- **En el repositorio:**
  - `figma/components.json`, con la clave del componente, su archivo de código y sus propiedades tal como han quedado en Figma (nombre, tipo, valores, valor por defecto y orden);
  - `figma/variables.json`, si ha cambiado;
  - `docs/componentes.md` y `metrics/metrics.json`, puestos al día con `npm run checks`.

## Checklist

Antes de terminar, comprueba:

- [ ] Se ve igual que su historia de Storybook.
- [ ] Todos los nombres en Figma están en inglés.
- [ ] Cada propiedad es igual que en el mapa (nombre, tipo, valores y orden), con el valor por defecto de la historia principal.
- [ ] Ningún texto ni contenido es inventado: todo sale de una historia.
- [ ] Los componentes de dentro son instancias, y los iconos, instancias de la página Icons.
- [ ] Los textos tienen su estilo de texto: el semántico si coincide, o el de componente (`button/md`) si no.
- [ ] No hay ningún valor suelto: colores, espacios, radios, sombras y bordes enlazados a variables.
- [ ] Las capas tienen los nombres de `anatomy`, en inglés y en camelCase.
- [ ] La cuadrícula está dentro de un marco, con el título y la línea y sin descripción.
- [ ] Las filas y las columnas están agrupadas por niveles, y cada grupo tiene su corchete y su etiqueta lila.
- [ ] No hay ningún nombre de propiedad suelto: las etiquetas llevan solo el valor, salvo las de `false` y `true`, que llevan «nombre: valor».
- [ ] Hay una línea discontinua lila entre cada casilla.
- [ ] `figma/components.json` tiene el componente con su clave, su `url` y sus propiedades, y `npm run checks` lo da en ✅ en la columna Figma de `docs/componentes.md`.
