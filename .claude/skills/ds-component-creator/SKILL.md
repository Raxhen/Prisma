---
name: ds-component-creator
description: Crea un componente nuevo de Prisma de principio a fin. Primero el contrato y los tokens, y una vista previa, cada uno con el visto bueno de una persona; después el código, sus historias de Storybook, su test, la revisión de accesibilidad, Figma y docs/componentes.md. Úsala cuando haga falta un componente que todavía no existe en src/components/. No sirve para cambiar un componente que ya existe (se amplía con una variante o una prop) ni para pantallas.
---

# ds-component-creator

## Alcance

- **Crea un componente nuevo**, con todas sus piezas:
  - el contrato y los tokens;
  - el código, las historias de Storybook y el test;
  - la revisión de accesibilidad;
  - Figma;
  - `docs/componentes.md`, que se genera con `npm run checks`.
- **Sigue el orden de AGENTS.md** («Antes de escribir código», paso 6): primero el contrato y los tokens de componente, y después el código, la historia y el test.
- **Tres paradas** en las que espera el visto bueno de una persona (AGENTS.md, Permisos):
  1. el contrato;
  2. los tokens nuevos, si hacen falta;
  3. la vista previa.

  En cada una, enseña lo que propone, **pregunta** y no sigue hasta que la persona responda. Si pide cambios, los hace y vuelve a preguntar.
- **No sirve para cambiar un componente que ya existe.** Si hace la misma función que otro, se le añade una variante o una prop (AGENTS.md, «Antes de escribir código», paso 5). Eso es un cambio de contrato, no un componente nuevo.
- **Un nombre de prop o de valor de `variant`** que no esté en `docs/prop-map.md` también para y pregunta: lo aprueba una persona (ADR-002).
- **Usa las otras skills** en vez de hacerlo a mano:
  - `ds-a11y-checker`, para la accesibilidad;
  - `components-to-figma`, para Figma.

## Archivos que lee

- **`contracts/contract.schema.json`:** cómo tiene que ser el contrato: los campos obligatorios, `guidelines`, `content` y, si hace falta, `figmaExceptions`.
- **`contracts/*.json`:** los contratos que ya existen, como modelo y para ver si ya hay un componente parecido.
- **`docs/prop-map.md`:** los nombres de las props y de los valores de `variant`, y los prohibidos.
- **`tokens/tokens.json`:** los tokens que existen, para usar los que ya hay y crear solo los que falten.
- **`tokens/README.md`:** cómo se crea y se nombra un token, cuándo hace falta uno de componente, las reglas de uso y qué hacer después de cambiar `tokens.json`.

**También consulta:**
- `docs/componentes.md`, la lista de componentes;
- `src/components/index.ts`, lo que ya se exporta;
- un componente parecido de `src/components/`, como modelo de código, de historia y de test;
- `docs/accesibilidad.md`;
- `docs/figma-map.md`.

## Pasos

### 1. Comprueba que no existe

- Busca el nombre y la función del componente en `contracts/`, en `src/components/index.ts` y en `docs/componentes.md`.
- **Si existe con ese nombre,** para y dilo.
- **Si hay uno que hace la misma función,** aunque se llame distinto, para y propón ampliarlo con una variante o una prop. Por ejemplo, un «botón de peligro» es Button con `variant="error"`.
- **Si solo se parece pero hace otra cosa,** sigue: es un componente nuevo. Por ejemplo, un acordeón no es un desplegable.
- Crea la rama.

### 2. Escribe el contrato y para

1. **Escribe `contracts/<componente>.json`,** en minúsculas, siguiendo `contracts/contract.schema.json`:
   - La primera línea es `"$schema": "./contract.schema.json"`.
   - Rellena todos los campos obligatorios: `name`, `file`, `import`, `purpose`, `neverUseFor`, `props`, `states`, `anatomy`, `tokens`, `a11y`, `usage`, `guidelines` (con `do` y `dont`), `content` (con `rules`) y `governance`.
   - Rellena también `composedOf` si lleva otros componentes dentro.
2. **Las props** usan nombres de `docs/prop-map.md`:
   - `variant`, `size`, `iconStart`, `heading`, `onClose`…;
   - los atributos de HTML, con su nombre de HTML.

   Si hace falta un nombre que no está en el mapa, apúntalo como pregunta.
3. **Los tokens** del contrato son los de componente que va a usar (`component.<componente>.…`), aunque todavía no existan. Se crean en el paso 3.
4. **Comprueba que cumple el esquema.** Por ejemplo, con `npx ajv-cli validate --spec=draft2020 -s contracts/contract.schema.json -d contracts/<componente>.json`, o con el validador que haya. Después ejecuta `npm run figma-map`:
   - si una prop no encaja en ninguna regla de `figma/reglas.json`, propón su excepción en `figmaExceptions`;
   - el componente aparece en `docs/figma-map.md`.
5. **Para y enseña el contrato:**
   - para qué sirve y cuándo no usarlo;
   - sus props, con su tipo y su valor por defecto;
   - sus estados;
   - sus partes (`anatomy`);
   - sus reglas de uso y de texto;
   - qué propiedades tendrá en Figma (`docs/figma-map.md`).

   Pregunta si se aprueba, y no sigas hasta tener la respuesta.

### 3. Los tokens nuevos, si hacen falta, y para

1. **Por cada token del contrato,** mira si ya existe. Según `tokens/README.md`, un token de componente solo se crea si el valor **no es igual** que el semántico general, o si conviene poder cambiarlo sin tocar el resto.
2. **Si hacen falta tokens nuevos,** escríbelos con la estructura de `tokens/tokens.json` y las normas de `tokens/README.md`:
   - el **nivel** correcto, y en un componente casi siempre `component`;
   - el **nombre**, con la fórmula de su sección 2;
   - un **`$value`** con un alias al nivel de abajo, entre llaves y con la ruta completa;
   - una **`$description`** en español;
   - su **`$type`** en el grupo;
   - el **modo oscuro** en `$extensions` si es un semántico de color.
3. **Para y enseña los tokens nuevos,** en un bloque con la misma forma que en `tokens.json`:
   - por qué hace falta cada uno;
   - a qué semántico apunta;
   - el contraste que tendrá si es un color de texto, icono, borde o foco.

   Pregunta si se aprueban, y no sigas hasta tener la respuesta.
4. **Cuando se aprueben,** añádelos a `tokens/tokens.json` y sigue «Después de cambiar `tokens.json`» de `tokens/README.md`:
   - `npm run tokens`, que regenera `src/styles/tokens.css`, `src/styles/theme.css` y `docs/tokens.md`;
   - `npm run contrast`, sin ninguna pareja que falle. Si el componente tiene un fondo nuevo, añádelo a su grupo en `tokens/contrast-pairs.json`.
5. **Si no hace falta ningún token nuevo,** dilo y sigue sin parar.

### 4. La vista previa, y para

1. **Escribe una historia de Storybook provisional,** `src/components/<Componente>.stories.tsx`. Enseña el componente en **todos sus estados**: cada `variant`, cada `size` y cada estado del contrato (`states`).
   - Va montado con su **anatomía**: las partes del contrato, con sus elementos de HTML.
   - Usa sus **tokens reales**: las clases de `docs/tokens.md`.
   - Puede ser un esbozo sin toda la lógica, pero sin ningún valor escrito a mano.
2. **Compila Storybook** (`npm run build-storybook`) y haz una **captura** de la historia, en modo claro y oscuro, con Playwright.
3. **Abre la PR** con el contrato, los tokens y la vista previa. Pon la captura en su descripción y di que el componente **todavía no está terminado**.
4. **Para y enseña la vista previa:** la captura y el enlace a la PR. Pregunta si tiene el visto bueno, y no sigas hasta tener la respuesta.

### 5. Construye el componente

- **Escribe `src/components/<Componente>.tsx`,** con el mismo patrón que los componentes que ya existen:
  - un tipo `<Componente>Props` exportado;
  - las props del contrato, con sus valores por defecto;
  - las partes de `anatomy`.
- **Solo con las clases de sus tokens de componente** (`docs/tokens.md`) y las clases de colocación de `scripts/checks/colocacion.json` (las enseña `docs/componentes.md`):
  - ni colores de la paleta de Tailwind, ni hex, ni valores entre corchetes;
  - el foco, con las utilidades `focus-ring-*`.
- **Solo con nombres del prop map,** igual que en el contrato.
- **Los imports de componentes,** con `@/components`. **Los iconos,** de Tabler Icons.
- **El nombre accesible:** si el componente es interactivo, TypeScript tiene que dar error cuando le falte el nombre, como en Button, Badge o Input.

### 6. Las historias y el test

- **Sustituye la historia provisional por las definitivas,** en `src/components/<Componente>.stories.tsx`:
  - `Playground`, la principal, que usa `components-to-figma` como modelo;
  - **una historia por estado** del contrato;
  - la historia **Teclado**, que recorre con Tab sus partes interactivas y llama a `expectFocusRing`. Si el componente no es interactivo, comprueba que Tab no se para en él.
- **Escribe `src/components/<Componente>.test.tsx`,** junto al componente. Prueba cada prop y cada estado del contrato, sin repetir lo que ya prueban el teclado y la accesibilidad de Storybook.

### 7. Expórtalo

Añade el componente y sus tipos a `src/components/index.ts`.

### 8. Pasa ds-a11y-checker

- Usa la skill `ds-a11y-checker` con el componente.
- Arregla lo que falle y pon su informe en la PR.

### 9. Llévalo a Figma

- Usa la skill `components-to-figma` con el componente. Escribe `figma/components.json`, con el enlace a su página en `url`.
- **Si en esta sesión no hay ningún conector de Figma,** por ejemplo en una sesión en la nube:
  - dilo en la PR: `npm run checks` lo dará en ❌ en la columna Figma hasta que se pase;
  - da el mensaje para pasarlo después desde un ordenador con figma-cli.

### 10. Pasa npm run checks

- Ejecuta `npm run checks`. Pasa los cinco checks de las reglas críticas, calcula el estado del componente (draft, beta o stable, según el ADR-004) y escribe `docs/componentes.md`, `docs/relaciones.json` y `metrics/metrics.json`. Ninguno se edita a mano: si el estado no es el que esperabas, arregla el componente.
- Si el componente usa una clase de colocación nueva, añádela a `scripts/checks/colocacion.json` con su motivo, y dilo en la PR para que la revise una persona.

### Antes de terminar

- Pasa todo lo de «Antes de terminar» de AGENTS.md:
  - `npm run tokens -- --check` y `npm run figma-map -- --check`;
  - `npm run build`, `npm test` y `npm run lint`;
  - `npm run build-storybook` y `npm run checks`.
- Pon al día la PR con lo que se ha hecho desde la vista previa.

## Resultado

**Una PR con el componente entero:**
- `contracts/<componente>.json`, aprobado;
- los tokens nuevos aprobados, si los hay, con `src/styles/` y `docs/tokens.md` regenerados y `docs/contraste.md` al día;
- `src/components/<Componente>.tsx`, `.stories.tsx` y `.test.tsx`;
- su exportación en `src/components/index.ts`;
- `docs/figma-map.md` y `figma/components.json` al día, y `docs/componentes.md`, `docs/relaciones.json` y `metrics/metrics.json` generados con `npm run checks`;
- en la descripción:
  - la captura de la vista previa;
  - el informe de `ds-a11y-checker`;
  - lo que queda pendiente, como Figma si no había conector.

## Checklist

Antes de terminar, comprueba:

- [ ] El componente no existía, ni otro que haga la misma función.
- [ ] El contrato cumple `contracts/contract.schema.json`, empieza por `"$schema"`, tiene `guidelines` y `content`, y está **aprobado**.
- [ ] Los tokens nuevos siguen `tokens/README.md`, están **aprobados**, y se han pasado `npm run tokens` y `npm run contrast` sin fallos.
- [ ] La vista previa, con su captura en la PR, tiene el **visto bueno**.
- [ ] El componente usa solo las clases de sus tokens y de colocación: ningún valor escrito a mano.
- [ ] Todas las props y los valores de `variant` están en `docs/prop-map.md`, y ninguno es de sus prohibidos.
- [ ] Hay una historia por estado, la historia `Playground` y la historia **Teclado**, y el test prueba cada prop y cada estado del contrato.
- [ ] Está exportado, con sus tipos, en `src/components/index.ts`, y se importa siempre con `@/components`.
- [ ] `ds-a11y-checker` pasa sin fallos, y su informe está en la PR.
- [ ] Está en Figma con `components-to-figma`, o la PR dice que falta y cómo hacerlo.
- [ ] `npm run checks` pasa, y `docs/componentes.md` tiene la fila del componente con su estado.
- [ ] Pasan las comprobaciones de «Antes de terminar» de AGENTS.md.
