# Estado de los componentes

Una fila por componente de `src/components/`. Cuando añadas o cambies un componente, actualiza esta tabla en la misma PR.

| Componente | Storybook | Solo tokens | Teclado | Nombre accesible | Accesibilidad | Contrato | Tests | Figma |
|---|---|---|---|---|---|---|---|---|
| Badge | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/badge.json) | [✅](../src/components/Badge.test.tsx) | — |
| Button | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/button.json) | [✅](../src/components/Button.test.tsx) | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=4-2) |
| Card | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/card.json) | [✅](../src/components/Card.test.tsx) | — |
| Dialog | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/dialog.json) | [✅](../src/components/Dialog.test.tsx) | — |
| Input | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/input.json) | [✅](../src/components/Input.test.tsx) | — |
| Switch | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/switch.json) | [✅](../src/components/Switch.test.tsx) | [✅](https://www.figma.com/design/jonT684wpq4cGq9GRAIx9g/Prisma?node-id=6-881) |
| Textarea | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/textarea.json) | [✅](../src/components/Textarea.test.tsx) | — |
| Toast | ✅ | ✅ | ✅ | ✅ | ✅ | [✅](../contracts/toast.json) | [✅](../src/components/Toast.test.tsx) | — |

**Figma** quiere decir que el componente está en Figma, en su propia página, pasado con la skill `components-to-figma`, y apuntado en `figma/components.json`. «—» quiere decir que todavía no se ha pasado.

**Solo tokens** quiere decir que el componente no usa colores de la paleta de Tailwind (`bg-blue-600`…) ni sus escalas de texto, espaciado, radio, borde o sombra (`text-sm`, `p-4`, `rounded-lg`…). Todo eso sale de sus tokens de componente. Las clases de cada token están en `docs/tokens.md`.

Los tamaños de los iconos también salen de tokens (`icon-size`). Las únicas clases de Tailwind que quedan en los componentes son de **colocación**, que no tiene tokens: `flex`, `w-full`, `w-lg` (el ancho del diálogo), `max-w-sm` (el ancho máximo del aviso), `resize-y` (el área de texto solo crece hacia abajo), `min-w-0`, `basis-24` (el ancho mínimo del encabezado de CardHeader antes de que su etiqueta baje de línea) `h-lh` (la caja del icono de un botón sin texto, que mide una línea de texto), y en Switch `appearance-none` (quita el aspecto de casilla del navegador), `relative` y `absolute` (el círculo va encima del interruptor) y `group` y `peer` (el interruptor cambia de color al pasar por el texto, y el círculo sigue al interruptor).

**Teclado** quiere decir que el componente cumple la regla 2 de `docs/accesibilidad.md` y que su historia **Teclado** de Storybook pasa: recorre con Tab sus partes interactivas, en orden, y comprueba que se ve el anillo de foco doble. Si el componente no es interactivo, como Card o Badge, comprueba que Tab no se para en él.

**Nombre accesible** quiere decir que el componente cumple la regla 3 de `docs/accesibilidad.md`: todo lo interactivo tiene un nombre que lee el lector de pantalla (su texto, su `label` o un `aria-label`), TypeScript da error si falta, y los iconos decorativos quedan ocultos al lector.

**Accesibilidad** quiere decir que el componente pasa las **cuatro reglas** de `docs/accesibilidad.md`:

1. **Contraste:** sus colores salen de tokens que pasan `npm run contrast` (`docs/contraste.md`).
2. **Navegación por teclado:** columna **Teclado**.
3. **Nombre accesible:** columna **Nombre accesible**.
4. **Lectura con lector de pantalla:** los encabezados se pueden poner en orden (el título de `CardHeader` elige su nivel con `headingLevel`), y los iconos decorativos quedan ocultos al lector.

Además, el panel **Accessibility** de Storybook no marca fallos en ninguna de sus historias, ni en modo claro ni en modo oscuro.

**Contrato** quiere decir que el componente tiene su contrato en `contracts/`, que cumple `contracts/contract.schema.json` y que todos sus tokens existen en `tokens/tokens.json`. El contrato dice para qué sirve el componente y cuándo no se usa, sus props, estados, partes y tokens, cómo se usa con teclado y lector de pantalla, sus reglas de uso (`guidelines`), cómo se escribe su texto (`content`) y qué se puede cambiar sin pasar por Prisma.

**Tests** quiere decir que el componente tiene su test de lógica al lado, con su mismo nombre (`Button.test.tsx`…), y que pasa con `npm test`. Prueba lo que hace cada prop y cada estado de su contrato (por ejemplo, que `disabled` impide pulsar el botón o que `errorMessage` une el mensaje de error al campo). No repite lo que ya prueba Storybook: el teclado, el anillo de foco y el panel de accesibilidad.
