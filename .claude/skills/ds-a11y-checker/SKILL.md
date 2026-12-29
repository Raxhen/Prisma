---
name: ds-a11y-checker
description: Revisa la accesibilidad de un componente de Prisma o de una pantalla de la app con las cuatro reglas de docs/accesibilidad.md (contraste; teclado y foco visible; nombre accesible; encabezados en orden y texto alternativo), da un informe por regla y arregla lo que falle. Úsala antes de abrir una PR con un componente o una pantalla nuevos o cambiados, cuando alguien pida revisar la accesibilidad, o cuando falle la historia Teclado o el panel Accessibility de Storybook. No sirve para los criterios que docs/accesibilidad.md lista como «todavía no se cubre».
---

# ds-a11y-checker

## Alcance

- **Revisa uno de estos dos:**
  - un **componente** de `src/components/`, con todas sus historias de Storybook;
  - una **pantalla** de `src/screens/`, en la app.
- **Las cuatro reglas** de `docs/accesibilidad.md`, ni más ni menos:
  1. **Contraste.**
  2. **Navegación por teclado:** foco visible, con el anillo doble, y lo que se pulsa mide al menos 44 × 44 px.
  3. **Nombre accesible.**
  4. **Lectura con lector de pantalla:** encabezados en orden y texto alternativo.
- **Lo que no cubre:** los criterios de «Lo que todavía no se cubre» de `docs/accesibilidad.md`. Si ves uno que falla, apúntalo en el informe como nota, pero no lo cuentes como fallo ni lo arregles.
- **Da un informe por regla** y **arregla lo que falle**, en una rama con su PR, como cualquier cambio (AGENTS.md).
- **Lo que no puede arreglar sola:** lo para y lo pregunta, porque lo decide una persona (AGENTS.md, Permisos):
  - un **token nuevo** o un cambio de color en `tokens/tokens.json`, por ejemplo si un color no llega al contraste;
  - un **cambio de contrato**, por ejemplo una prop nueva para poner un `aria-label`;
  - un **nombre nuevo** en `docs/prop-map.md`.

## Archivos que lee

- **`docs/accesibilidad.md`:** las cuatro reglas, con sus mínimos y su checklist. Manda sobre esta skill: si no coinciden, sigue lo que diga el documento.
- **Para un componente:**
  - `contracts/<componente>.json`: `a11y` (su rol, sus teclas y sus notas), `states` y `anatomy`;
  - `src/components/<Componente>.tsx`, el código;
  - `src/components/<Componente>.stories.tsx`, sus historias. Tiene que haber una historia **Teclado**.
- **Para una pantalla:** `src/screens/<pantalla>.tsx` y los componentes que usa.
- **El contraste:**
  - `tokens/contrast-pairs.json`, qué parejas de color y fondo se comprueban;
  - `docs/contraste.md`, el resultado, que se genera con `npm run contrast`.
- **`docs/tokens.md`:** qué clase tiene cada token, para saber de qué token sale cada color.
- **`src/stories/teclado.ts`:** `expectFocusRing`, la comprobación del anillo de foco doble que usan las historias Teclado.

**Herramientas de la skill**, en esta misma carpeta:
- **`revisar-historias.mjs`** abre cada historia de Storybook compilado en modo claro y oscuro. Recoge el resultado de axe-core, el mismo motor que el panel Accessibility, y dice si su prueba (como la de Teclado) pasa o falla.
- **`revisar-pantalla.mjs`** abre una pantalla de la app en modo claro y oscuro. Pasa axe-core, lista los encabezados en orden y la recorre con Tab. De cada parada dice su nombre, si se ve el anillo doble y si mide al menos 44 × 44 px.

Las dos usan Playwright y axe-core, que ya están en `node_modules`, y no cambian ningún archivo.

## Pasos

### 1. Prepara

1. Crea la rama, si vas a arreglar algo.
2. Ejecuta `npm run contrast`. Si alguna pareja falla, ya es un fallo de la regla 1.
3. **Si es un componente:** compila Storybook (`npm run build-storybook`) y ejecuta:

   ```bash
   node .claude/skills/ds-a11y-checker/revisar-historias.mjs componentes-<componente>
   ```

   El prefijo es el comienzo del id de las historias: `componentes-button` para Button. Los ids están en `storybook-static/index.json`.
4. **Si es una pantalla:** arranca la app (`npm run dev`) y ejecuta:

   ```bash
   node .claude/skills/ds-a11y-checker/revisar-pantalla.mjs "http://localhost:3000/#/<pantalla>"
   ```

   Para la app cuando acabes.

### 2. Revisa cada regla

Las herramientas encuentran muchos fallos, pero no todos. Cada regla tiene también una parte que se revisa leyendo el código.

**Regla 1 · Contraste**
- **Con herramienta:**
  - `npm run contrast` no tiene ninguna pareja que falle;
  - axe no da `color-contrast` en ninguna historia, en ningún modo.
- **Leyendo el código:**
  - todos los colores salen de clases de tokens (`docs/tokens.md`), nunca de la paleta de Tailwind ni hex;
  - cada texto va sobre el fondo para el que está pensado su token. Por ejemplo, `text-text-neutral-inverse` va sobre un fondo fuerte;
  - las dosis, los resultados y las fechas de citas usan `text-text-neutral-strong` (7:1);
  - los iconos con significado, los bordes de los campos y el anillo de foco llegan a 3:1.

**Regla 2 · Teclado y foco visible**
- **Con herramienta:**
  - la historia **Teclado** existe y su prueba pasa en los dos modos;
  - en una pantalla, cada parada de Tab tiene el anillo doble.
- **Leyendo el código:**
  - lo que se pulsa es un `<button>`, un `<a>` o un componente de Prisma, nunca un `<div>` con `onClick`;
  - el foco usa las utilidades `focus-ring-*`, nunca un anillo copiado a mano ni `outline-none` sin otro;
  - el orden de Tab sigue el orden de lectura;
  - Enter y Espacio pulsan, y Esc cierra lo que se abre, como dice `a11y.keyboard` del contrato;
  - nada que se pulse mide menos de 44 × 44 px.
- **Si falta la historia Teclado,** créala: recorre con Tab cada parte interactiva y llama a `expectFocusRing`. Si el componente no es interactivo, comprueba que Tab no se para en él.

**Regla 3 · Nombre accesible**
- **Con herramienta:**
  - axe no da `button-name`, `link-name`, `label`, `aria-input-field-name` ni parecidos;
  - en una pantalla, ninguna parada de Tab sale «sin nombre».
- **Leyendo el código:**
  - cada botón, enlace y campo tiene nombre: su texto, su `label` o un `aria-label`, en ese orden de preferencia;
  - el nombre dice **qué hace** («Borrar nota») y no cómo es («Papelera»);
  - TypeScript da error si falta el nombre, como en Button, Badge e Input. Si el componente deja crearlo sin nombre, es un fallo.

**Regla 4 · Encabezados en orden y texto alternativo**
- **Con herramienta:**
  - axe no da `heading-order`, `image-alt`, `svg-img-alt` ni `aria-hidden-focus`;
  - en una pantalla, `revisar-pantalla.mjs` no marca problemas en los encabezados: hay un solo `h1` y no se salta ningún nivel.
- **Leyendo el código:**
  - el nivel del encabezado dice cómo se organiza el contenido, y el tamaño lo pone el estilo de texto (`text-heading`, `text-title`…);
  - si el componente tiene encabezado, se puede elegir su nivel (como `headingLevel` en CardHeader);
  - los iconos e imágenes con significado tienen texto alternativo (`alt` o `role="img"` con `aria-label`);
  - los decorativos tienen `aria-hidden="true"` (o `alt=""`).

### 3. Escribe el informe

Una sección por regla, con este formato:

```markdown
### Regla 2 · Teclado y foco visible — ✗ 1 fallo

| Dónde | Qué falla | Arreglo |
|---|---|---|
| `Card.tsx`, enlace de la tarjeta | No enseña el anillo doble | Añadida `focus-visible:focus-ring-primary` |

Revisado: historia Teclado (claro y oscuro), orden de Tab, Esc cierra, 44 × 44 px.
```

- El estado de cada regla es **✓** si no falla nada, **✗** con el número de fallos, o **⚠** si hay algo que tiene que decidir una persona.
- Cada fallo dice **dónde está**, **qué falla** y **cómo se ha arreglado**, o por qué no se puede arreglar sin aprobación.
- Al final de cada regla va lo que se ha revisado, aunque haya salido bien.
- Las notas de criterios que no se cubren van en una sección aparte, al final.
- Escribe en español y sin jerga, como pide AGENTS.md.

### 4. Arregla lo que falle

- **Arregla en el componente, no en la pantalla.** Si una pantalla falla por un componente de Prisma, se arregla el componente, para que lo reciban todas las pantallas (AGENTS.md, «Errores típicos»).
- **Solo con tokens y nombres del prop map:** ningún valor escrito a mano.
- **Cada arreglo lleva su prueba:**
  - si es de teclado o de foco, en la historia **Teclado**;
  - si es de lógica, como que una prop ponga un `aria-label`, en el test del componente (`<Componente>.test.tsx`).
- **Pon al día los archivos del componente:** ejecuta `npm run checks`, que comprueba la accesibilidad de cada historia y escribe `docs/componentes.md` (no se edita a mano), y, si hace falta, pon al día el estado de `docs/accesibilidad.md`.
- **Lo que necesita a una persona** (un token, un contrato o un nombre nuevo del prop map) no se arregla: se propone en el informe con **⚠**, y se pregunta antes de seguir.

### 5. Vuelve a comprobar

- Repite el paso 1 hasta que no falle nada, salvo lo que espera a una persona.
- Pasa lo de «Antes de terminar» de AGENTS.md:
  - `npm run tokens -- --check` y `npm run figma-map -- --check`;
  - `npm run build`, `npm test` y `npm run lint`;
  - `npm run build-storybook`.
- Abre la PR con el informe en la descripción.

## Resultado

- **Un informe por regla**, con su estado (✓, ✗ o ⚠), cada fallo con dónde está y qué falla, y cómo se ha arreglado. Va en la respuesta y en la descripción de la PR.
- **Los arreglos**, en una rama con su PR, con sus pruebas en Storybook o en el test.
- **Las preguntas** de lo que tiene que decidir una persona: un token, un contrato o un nombre del prop map.

## Checklist

Antes de terminar, comprueba:

- [ ] `npm run contrast` no tiene ninguna pareja que falle, y axe no da fallos de contraste en modo claro ni oscuro.
- [ ] Todos los colores salen de tokens; las dosis, los resultados y las fechas usan el texto de 7:1.
- [ ] La historia **Teclado** existe y pasa en los dos modos, o, en una pantalla, cada parada de Tab tiene el anillo doble.
- [ ] Lo que se pulsa es un `<button>`, un `<a>` o un componente de Prisma, mide al menos 44 × 44 px, y el foco usa `focus-ring-*`.
- [ ] Cada botón, enlace y campo tiene un nombre que dice qué hace, y TypeScript da error si falta.
- [ ] Hay un solo `h1` por pantalla, los encabezados no se saltan niveles y su tamaño lo pone el estilo de texto.
- [ ] Los iconos e imágenes con significado tienen texto alternativo, y los decorativos están ocultos al lector.
- [ ] `revisar-historias.mjs` o `revisar-pantalla.mjs` termina sin fallos, salvo los que esperan a una persona.
- [ ] Cada arreglo está en el componente, no copiado en la pantalla, y tiene su prueba.
- [ ] Nada que necesite a una persona (un token, un contrato o un nombre del prop map) se ha cambiado sin preguntar.
- [ ] El informe tiene las cuatro reglas, con su estado, y está en la PR.
- [ ] Pasan las comprobaciones de «Antes de terminar» de AGENTS.md.
