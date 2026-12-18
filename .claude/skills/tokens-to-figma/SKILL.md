---
name: tokens-to-figma
description: Pasa los tokens de Prisma a Figma, o los pone al día, con el conector de Figma que esté conectado (el MCP de Figma o figma-cli). Crea las colecciones de variables Primitives, Semantic y Component, los estilos de texto (los semánticos y los de componente que hagan falta), los estilos de sombra y la página Fundamentos, y escribe figma/variables.json. Úsala cuando haya que llevar los tokens a un archivo de Figma por primera vez, o después de cambiar tokens/tokens.json. No sirve para los iconos ni para los componentes.
---

# tokens-to-figma

## Alcance

- Pasa a Figma los **tokens** de Prisma: variables, estilos de texto, estilos de sombra y la página **Fundamentos**.
- Los **iconos** los pasa la skill `icons-to-figma`, y los **componentes**, la skill `components-to-figma`.
- **Figma es un reflejo de los tokens** (ADR-003): si no coinciden, se actualiza Figma, nunca los tokens.
- **Solo lee el repositorio:** no cambia ningún token. Si falta un token o hay uno mal, para y avisa: un token nuevo lo decide una persona (AGENTS.md, Permisos).

**Conector.** Usa el que esté conectado:
- **figma-cli:** ejecuta el código del Plugin API de Figma con `figma-cli eval --file <script.js>`. Antes, comprueba la conexión con `figma-cli daemon status`.
- **MCP de Figma:** usa su herramienta para ejecutar código en el archivo, si la tiene.

Si ninguno puede crear variables en el archivo abierto, para y dilo. Hace falta poder editar el archivo.

## Archivos que lee

- `tokens/tokens.json`: la fuente de todos los tokens, en formato DTCG, con los niveles `primitive`, `semantic` y `component`. Cada token tiene `$value` y `$description`. El modo oscuro está en `$extensions` → `"prisma.modes"` → `dark`.
- `tokens/contrast-pairs.json`: no son tokens y no se pasan. Sirve para saber qué parejas de texto y fondo están comprobadas.
- `tokens/README.md`: cómo se nombra cada token, qué significa cada parte del nombre y sus reglas de uso.
- `src/styles/tokens.css`: el nombre de cada token en el código (su variable CSS). De aquí sale la sintaxis de código de cada variable.

## Pasos

1. **Lee los tokens** de `tokens/tokens.json` y resuelve los alias (`{semantic.color…}`) para saber a qué apunta cada uno.

2. **Crea las colecciones** (o úsalas si ya existen; no las dupliques):

   | Colección | Tokens | Modos |
   |---|---|---|
   | `Primitives` | `primitive.*` | Uno: `Value` |
   | `Semantic` | `semantic.*` | `Light` y `Dark` (si el plan de Figma solo permite un modo, solo `Light`, y se apunta en `limitations`) |
   | `Component` | `component.*` | Uno: `Value` (sus colores cambian de modo a través de Semantic) |

3. **Crea una variable por token**, con el mismo nombre que en el código y en carpetas: se quita el nivel y cada punto pasa a ser una barra.
   - `primitive.color.gray.50` → `color/gray/50`
   - `semantic.color.background.primary.default.rest` → `color/background/primary/default/rest`
   - `component.button.background.primary.default.rest` → `button/background/primary/default/rest`

   **No se pasan:**
   - los **breakpoints** (`primitive.breakpoint.*`);
   - las **sombras**: Figma no tiene variables de sombra, así que las semánticas pasan a estilos de sombra (paso 8) y las de componente apuntan a ellos.

   **Tipo y valor:**
   - **Colores** → `COLOR`. El valor sale de `hex` y, si lo tiene, de `alpha` (de 0 a 1).
   - **Medidas en px** (espaciado, radio, borde, tamaño de icono, sombra) → `FLOAT`, con el número.
   - **Medidas en rem** (`font-size`, `line-height`) → `FLOAT` en píxeles, porque Figma solo las enlaza en píxeles. 1rem son 16px: 1.5rem son 24px y 1.875rem son 30px.
   - **`font-weight`** → `FLOAT`, con el número: 400, 500, 600 o 700.
   - **`font-family`** → `STRING`, con el nombre de la familia, que es el primero de la lista que sea una familia de verdad. Por ejemplo, `Atkinson Hyperlegible Next`, y nunca `-apple-system`, `ui-monospace` ni `sans-serif`.

   **Descripción:** la de `$description`.

4. **Pon los valores con alias:**
   - En **Primitives**, el valor real.
   - En **Semantic**, siempre un alias a su variable de Primitives (`figma.variables.createVariableAlias`). En `Light` va el de `$value` y en `Dark` el de `$extensions` → `"prisma.modes"` → `dark`; si no tiene, el mismo que en `Light`.
   - En **Component**, siempre un alias a su variable de Semantic.
   - Ningún valor de Semantic ni de Component se escribe a mano.

5. **Limita dónde se ofrece cada variable** (`scopes`), para que en Figma solo salga donde tiene sentido:

   | Variables | Dónde se ofrecen |
   |---|---|
   | Todas las de Primitives | En ningún sitio (`[]`): solo sirven para los alias |
   | Color con `background` en el nombre | Fondo de marcos y formas (`FRAME_FILL`, `SHAPE_FILL`) |
   | Color con `text` en el nombre | Color de texto (`TEXT_FILL`) |
   | Color con `icon` en el nombre | Solo el trazo de los vectores (`STROKE_COLOR`). Figma no tiene un ámbito solo para vectores: es el más cercano |
   | Color con `border` en el nombre | Trazo (`STROKE_COLOR`) |
   | Color con `focus` en el nombre | Trazo y sombra (`STROKE_COLOR`, `EFFECT_COLOR`) |
   | `spacing` | Separación y relleno (`GAP`) |
   | `icon-size` | Ancho y alto (`WIDTH_HEIGHT`) |
   | `radius` | Radio de las esquinas (`CORNER_RADIUS`) |
   | `border-width` | Grosor del trazo (`STROKE_FLOAT`) |
   | `font-family`, `font-size`, `font-weight` y `line-height` | Solo su campo de texto (`FONT_FAMILY`, `FONT_SIZE`, `FONT_WEIGHT`, `LINE_HEIGHT`) |

   Si un color de Component no encaja en ninguna fila, mira a qué semántico apunta y usa la fila de ese semántico.

6. **Guarda el nombre del código** en cada variable, con `setVariableCodeSyntax('WEB', …)`. Es su variable CSS de `src/styles/tokens.css`, que lleva delante el nivel:
   - `color/text/neutral/default/rest`, de Semantic → `var(--semantic-color-text-neutral-default-rest)`
   - `button/radius/default`, de Component → `var(--component-button-radius-default)`

   Comprueba que cada nombre existe en `tokens.css`. Si alguno no existe, para y avisa.

7. **Crea los estilos de texto**, uno por cada estilo semántico: `display`, `heading`, `title`, `body`, `label` y `caption`. Cada estilo tiene cuatro campos, enlazados a sus variables con `setBoundVariable`:
   - `fontFamily` → `font-family/sans` de Primitives (no hay familia en Semantic);
   - `fontSize` → `font-size/<estilo>` de Semantic;
   - `fontWeight` → `font-weight/<estilo>` de Semantic;
   - `lineHeight` → `line-height/<estilo>` de Semantic, en píxeles.

   Antes de enlazarlos, carga la fuente con el estilo que toca a su peso: 400 `Regular`, 500 `Medium`, 600 `SemiBold` y 700 `Bold`. Si la fuente no está en Figma, para y avisa.

   **Estilos de texto de componente.** Algunos componentes mezclan el tamaño de un estilo con el peso de otro. Por ejemplo, Button `md` tiene el tamaño y la altura de línea de `body` y el peso de `label`. Para que en Figma también tengan estilo:
   - **Qué grupos se miran:** cada grupo de tipografía de un componente, el mismo que en el código crea una clase `text-<componente>-…` (docs/tokens.md). Es su token `font-size`, con su `line-height` y su `font-weight`, que pueden ser de la misma talla, de la pieza (`default`) o del componente entero.
   - **Si coincide con un estilo semántico,** con el mismo tamaño, la misma altura de línea y el mismo peso, no se crea nada: el componente usa ese estilo. Si el grupo no tiene peso, cuenta como 400, el normal, como en el código.
   - **Si no coincide con ninguno,** se crea un estilo de texto de componente:
     - **nombre:** la ruta de su `font-size` sin el nivel ni `font-size`, con barras y sin un `default` al final. Por ejemplo, `component.button.font-size.md` → `button/md` y `component.input.hint.font-size.default` → `input/hint`;
     - **campos:** los cuatro enlazados a variables de Component (`button/font-size/md`, `button/line-height/md`, `button/font-weight/default`), y la familia, a `font-family/sans` de Primitives;
     - **si no tiene peso,** se usa `font-weight/body` de Semantic, que vale 400.
   - **Ningún estilo es inventado:** cada uno sale de tokens que ya existen. Nunca se crea un token para un estilo.
   - Hoy son 14: `button/md`, `button/lg`, `input/hint`, `input/error`, `input/sm`, `input/lg`, `card/description`, `badge/sm`, `textarea/hint`, `textarea/error`, `textarea/sm`, `textarea/lg`, `toast/heading` y `toast/message`.

8. **Crea los estilos de sombra**, uno por cada sombra semántica (`shadow/elevation/sm`, `md` y `lg`). El color, el desplazamiento, el desenfoque y la extensión se enlazan a sus variables de Primitives con `setBoundVariableForEffect`.

9. **Crea la página Fundamentos** (o vacíala y vuelve a crearla si ya existe). Enseña los tokens de forma visual, usando las propias variables y estilos, y no valores copiados:
   - **Color:** una muestra por cada variable de Semantic, agrupada por carpeta (`background`, `text`, `icon`, `border` y `focus`), con su nombre y su sintaxis de código. Va dos veces: en un marco con el modo `Light` y en otro con el modo `Dark`, si existe.
   - **Tipografía:** una línea de ejemplo por estilo de texto, con su tamaño, su peso y su altura de línea.
   - **Espaciado, tamaños de icono, radios y grosores de borde:** una muestra por cada variable de Semantic.
   - **Sombras:** una tarjeta por cada estilo de sombra.
   - **Primitives:** las paletas de color, en una sección aparte y más pequeña.

10. **Escribe `figma/variables.json`** en el repositorio:

    ```json
    {
      "syncedAt": "2026-12-15T10:30:00Z",
      "figmaFile": "Nombre del archivo de Figma",
      "commit": "el commit de tokens/tokens.json que se ha pasado",
      "collections": {
        "Primitives": { "modes": ["Value"], "variables": 0 },
        "Semantic": { "modes": ["Light", "Dark"], "variables": 0 },
        "Component": { "modes": ["Value"], "variables": 0 }
      },
      "variables": [
        {
          "token": "semantic.color.text.neutral.default.rest",
          "collection": "Semantic",
          "name": "color/text/neutral/default/rest",
          "type": "COLOR",
          "scopes": ["TEXT_FILL"],
          "codeSyntax": "var(--semantic-color-text-neutral-default-rest)",
          "id": "VariableID:…"
        }
      ],
      "textStyles": ["display", "heading", "title", "body", "label", "caption", "button/md", "button/lg"],
      "effectStyles": ["shadow/elevation/sm", "shadow/elevation/md", "shadow/elevation/lg"],
      "limitations": [
        "Semantic solo tiene el modo Light: el plan de Figma de este archivo solo permite un modo por colección."
      ]
    }
    ```

    `syncedAt` es la fecha y la hora en que termina la sincronización, en formato ISO 8601 y en UTC. `limitations` lista lo que Figma no ha podido guardar y por qué (ADR-003, sección 5); si no falta nada, va vacía (`[]`).

11. **Si ya había variables en Figma:**
    - Las que siguen en el código se actualizan.
    - Las que faltan se crean.
    - Las que ya no están en el código **no se borran**: se apuntan en la respuesta, para que una persona decida, porque borrarlas puede romper diseños que las usan.

12. **Propón el resultado** en una rama y una PR con `figma/variables.json`, como cualquier cambio (AGENTS.md).

## Resultado

- En Figma:
  - las colecciones **Primitives**, **Semantic** (con `Light` y `Dark`, si el plan de Figma lo permite) y **Component**, con una variable por token, menos los breakpoints y las sombras;
  - los **6 estilos de texto** semánticos, los **estilos de texto de componente** que hagan falta y los **3 estilos de sombra**;
  - la página **Fundamentos**.
- En el repositorio, `figma/variables.json`, con la fecha en `syncedAt` y lo que falte en `limitations`.

## Checklist

Antes de terminar, comprueba:

- [ ] Hay tres colecciones, `Primitives`, `Semantic` y `Component`, sin duplicados, y `Semantic` tiene los modos `Light` y `Dark`, o solo `Light` con la razón en `limitations`.
- [ ] Cada colección tiene tantas variables como tokens tiene su nivel en `tokens.json`, sin contar los breakpoints ni las sombras.
- [ ] No hay ninguna variable de breakpoint.
- [ ] Los nombres son los del código, en carpetas, sin el nivel delante.
- [ ] Todas las variables de Semantic son alias de Primitives, y todas las de Component, alias de Semantic. Ninguna tiene un valor escrito a mano.
- [ ] Si hay modo `Dark`, cada variable de Semantic apunta en él a lo que dice su `$extensions`. Revisa al menos `color/text/neutral/default/rest`, `color/background/neutral/default/rest` y `color/focus/primary/default/rest`.
- [ ] Los `font-size` y `line-height` están en píxeles. Por ejemplo, `font-size/heading` da 30 y `line-height/heading` da 36.
- [ ] `font-weight` es un número (400, 500, 600 o 700), y `font-family`, el texto `Atkinson Hyperlegible Next` en `font-family/sans`.
- [ ] Las variables de Primitives no se ofrecen en ningún sitio. Las de `icon` solo en el trazo. Cada una de las demás, solo en los sitios de su fila del paso 5.
- [ ] Cada variable tiene su sintaxis de código, `var(--…)`, y ese nombre existe en `src/styles/tokens.css`.
- [ ] Los 6 estilos de texto tienen sus cuatro campos enlazados a variables, y los 3 estilos de sombra, su color y sus medidas.
- [ ] Hay un estilo de texto de componente por cada grupo de tipografía que no coincide con ningún estilo semántico, ni uno más, con sus campos enlazados a variables de Component, y todos están en `textStyles` de `figma/variables.json`.
- [ ] La página Fundamentos usa las variables y los estilos, sin valores copiados, y se ve bien en `Light` y, si existe, en `Dark`.
- [ ] `figma/variables.json` existe, tiene `syncedAt` con la fecha de hoy, su `commit` es el último que cambió `tokens/tokens.json`, sus números coinciden con los de Figma y `limitations` dice todo lo que falta.
- [ ] No se ha cambiado nada en `tokens/` ni en `src/styles/`.
