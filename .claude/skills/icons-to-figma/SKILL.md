---
name: icons-to-figma
description: Pasa a una página Icons de Figma los iconos de Tabler Icons que usan los componentes de Prisma, y solo esos, en versión outline. Cada icono es un componente de Figma de 24 × 24 px, con su trazo enlazado a las variables de Prisma. Úsala antes de components-to-figma, después de tokens-to-figma, y otra vez cuando un componente empiece a usar un icono nuevo. No sirve para los tokens ni para los componentes.
---

# icons-to-figma

## Alcance

- Pasa a Figma los **iconos que usan los componentes** de Prisma, no toda la librería de Tabler Icons.
- Solo la versión **outline** (de trazo). Nunca los **filled** (rellenos), aunque existan con el mismo nombre.
- **Orden:** se usa **antes de `components-to-figma`**, que los necesita para el intercambio de instancia (cambiar un icono por otro dentro de un componente).
- **Requisito:** `tokens-to-figma` ya ejecutada. Los iconos se enlazan a sus variables. Si no existen `color/icon/neutral/default/rest` y `border-width/strong` en la colección `Semantic`, para y pide que se pase antes `tokens-to-figma`.
- Los **tokens** los pasa `tokens-to-figma`, y los **componentes**, `components-to-figma`.
- **Figma es un reflejo del repositorio** (ADR-003): el dibujo sale de Tabler Icons tal cual, y esta skill no cambia nada en el repositorio.

**Conector.** Usa el que esté conectado, como en `tokens-to-figma`:
- **figma-cli:** ejecuta el código del Plugin API de Figma con `figma-cli eval --file <script.js>`. Antes, comprueba la conexión con `figma-cli daemon status`.
- **MCP de Figma:** usa su herramienta para ejecutar código en el archivo, si la tiene.

Si ninguno puede crear componentes en el archivo abierto, para y dilo.

## Archivos que lee

- `src/components/*.tsx`: qué iconos importan de `@tabler/icons-react`, en las líneas `import { IconX, … } from '@tabler/icons-react'`.
  - Cuentan los archivos de los componentes (`Toast.tsx`) y sus historias (`Toast.stories.tsx`), porque las historias son los ejemplos que se reproducen en Figma, como un Button con el icono `IconPlus`.
  - **No cuentan los tests** (`*.test.tsx`): sus iconos solo sirven para probar.
- `node_modules/@tabler/icons-react/dist/esm/icons/Icon<Nombre>.mjs`: el dibujo de cada icono. Está en su `__iconNode`, una lista de `["path", { d: "…" }]` sobre una caja de 24 × 24.
- `node_modules/@tabler/icons-react/dist/esm/defaultAttributes.mjs`: cómo se dibujan los outline: `viewBox="0 0 24 24"`, `fill="none"`, `stroke-width="2"`, `stroke-linecap="round"` y `stroke-linejoin="round"`.

Si `node_modules` no existe, ejecuta antes `npm install`.

## Pasos

1. **Haz la lista de iconos.**
   - Junta los nombres que importan los componentes y sus historias, sin repetir ninguno y en orden alfabético.
   - Descarta los que terminan en `Filled`.

2. **Mira lo que ya hay en Figma.**
   - Busca la página **Icons** o créala si no existe.
   - Apunta los componentes que ya tiene, por su nombre.
   - Crea **solo los iconos que falten**, sin duplicar ninguno. Así, cuando un componente use un icono nuevo, basta con volver a usar la skill.
   - Los iconos que están en Figma pero ya no usa ningún componente **no se borran**: se apuntan en la respuesta, para que una persona decida, porque borrarlos puede romper diseños que los usan.

3. **Pon el nombre** del código sin el prefijo `Icon`:
   - `IconPlus` → `Plus`
   - `IconAlertCircle` → `AlertCircle`

   Nunca `IconPlus` ni `tabler/Plus`.

4. **Crea cada icono como un componente nativo de Figma** (`figma.createComponent()`):
   - Mide 24 × 24 px.
   - No tiene relleno (`fills = []`).
   - Está listo para intercambiarse dentro de otros componentes.

5. **Dibuja el icono** con el dibujo de Tabler Icons tal cual, sin cambiar nada:
   1. Monta el SVG con los `path` de su `__iconNode` y los atributos de `defaultAttributes.outline`. El trazo va en negro (`stroke="#000"`), y solo sirve para crearlo.
   2. Créalo con `figma.createNodeFromSvg(svg)`.
   3. Junta todos sus vectores en **un único trazo vectorizado** con `figma.flatten(…)`.
   4. Mete el resultado en el componente, en su **misma posición** dentro de los 24 px.
   5. Borra el marco que ha creado `createNodeFromSvg`.

   **El trazo:**
   - Sigue siendo trazo, no relleno: **no se usa** «Outline stroke» (convertir el trazo en forma), para que su grosor se pueda enlazar.
   - Queda en **una sola capa**, que se llama siempre **`SVG`**.

   **La posición y la escala:**
   - El vector conserva su **tamaño y su posición naturales** dentro de los 24 px: no se estira ni se centra a mano.
   - Sus restricciones son `SCALE` en horizontal y en vertical, para que escale con el componente sin deformarse.

6. **Enlaza el color del trazo** al token semántico `color.icon.neutral`, que en Figma es la variable `color/icon/neutral/default/rest` de `Semantic`.
   - Se enlaza con `figma.variables.setBoundVariableForPaint(…, 'color', variable)`.
   - Nunca se escribe el color a mano.

7. **Enlaza el grosor del trazo** a la variable `border-width/strong` de `Semantic`, que vale 2 px como el trazo de Tabler Icons.
   - Se enlaza con `setBoundVariable('strokeWeight', variable)`.
   - Si la variable no vale 2, para y avisa: el dibujo dejaría de ser el de Tabler Icons.

8. **Escribe la descripción** de cada icono. Dice que es un icono outline de Tabler Icons, su nombre completo y su trazo:

   > Icono outline de Tabler Icons · IconPlus · trazo 2px

   No dice qué componentes lo usan, porque eso cambia y la descripción se quedaría vieja.

9. **Coloca los iconos en una cuadrícula** directamente en la página, sin marcos que los agrupen:
   - van en orden alfabético, con 24 px entre uno y otro, en horizontal y en vertical;
   - hay 8 por fila;
   - al añadir iconos nuevos, se vuelve a ordenar toda la cuadrícula.

10. **Devuelve la lista nombre → componente** al terminar, para que `components-to-figma` use cada icono en el intercambio de instancia. Por cada icono:
    - el nombre en Figma;
    - el nombre en el código;
    - el `id` y la `key` del componente;
    - si se ha creado ahora o ya existía.

    ```json
    [
      { "name": "Plus", "code": "IconPlus", "id": "12:34", "key": "a1b2c3…", "status": "creado" },
      { "name": "X", "code": "IconX", "id": "12:40", "key": "d4e5f6…", "status": "ya existía" }
    ]
    ```

## Resultado

- La página **Icons** en Figma, con **un componente por icono** que usan los componentes de Prisma.
- La lista nombre → componente para `components-to-figma`.
- En el repositorio no cambia nada.

## Checklist

Antes de terminar, comprueba:

- [ ] Los nombres no llevan prefijo: `Plus`, no `IconPlus` ni `tabler/Plus`.
- [ ] Cada icono es un componente de 24 × 24 px.
- [ ] Cada icono tiene una sola capa, llamada `SVG`, con un único trazo vectorizado.
- [ ] El dibujo es igual que el de Tabler Icons: compáralo con el icono en Storybook.
- [ ] Ningún icono está deformado: el vector conserva su tamaño y su posición, y escala con el componente.
- [ ] El grosor está enlazado a la variable `border-width/strong`.
- [ ] El color está enlazado al token `color.icon.neutral`, la variable `color/icon/neutral/default/rest`.
- [ ] La descripción dice el nombre completo y el trazo, como «Icono outline de Tabler Icons · IconPlus · trazo 2px».
- [ ] No hay ningún icono duplicado.
- [ ] Solo están los iconos que usan los componentes y sus historias, ninguno filled, y los que sobran se han apuntado en la respuesta.
- [ ] La cuadrícula va directamente en la página, sin marcos, con 24 px entre iconos.
- [ ] Se ha devuelto la lista nombre → componente.
