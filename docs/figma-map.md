# Mapa de Figma

> **Archivo generado** por `scripts/figma-map.mjs` a partir de `contracts/` y `figma/reglas.json`. No lo edites a mano: cambia los contratos o las reglas y ejecuta `npm run figma-map`.

Qué propiedad de Figma le toca a cada prop del código, qué regla lo decide y por qué, y cómo se llaman las capas de cada componente (las partes de anatomy del contrato, en camelCase como las props: `icon-start` → `iconStart`). Todo lo que acaba en Figma (los nombres, los tipos y los valores de las propiedades, y los nombres de las capas) va en inglés, igual que en el código.

- **Reglas:** están en `figma/reglas.json`. Cada prop se queda con la primera regla que encaja. En la tabla de reglas, `{prop}` es el nombre de la prop.
- **Excepciones:** lo que no encaja en ninguna regla está en `figmaExceptions` del contrato del componente, y lo aprueba una persona.
- **Puntos al final:** una booleana que enseña u oculta un texto o un icono se llama como su prop con un punto al final (`hint.`, `iconStart.`), porque Figma no deja dos propiedades con el mismo nombre (docs/prop-map.md, «Iconos en Figma»).
- **`state`:** es la única propiedad que solo existe en Figma. Dibuja los estados que en el código pone el navegador.
- **Por defecto:** el valor de cada variante cuando no se elige ninguno: el del contrato, o el primero si no tiene. El de un texto o un icono sale de la historia principal de Storybook, así que aquí sale «—».
- **Orden:** las propiedades van en el orden de esta tabla, que es el de las props del contrato, y `state` al final. `npm run checks` comprueba que `figma/components.json` tiene las mismas, en el mismo orden.

## Reglas

| Regla | Cuándo | En Figma |
|---|---|---|
| `excluded` | La prop es un evento (empieza por on y una mayúscula), se llama id, ref, key, className o style, empieza por aria- o data-, o es un atributo de HTML que no es true/false (inherited: true en el contrato). | No pasa |
| `icon` | La prop se llama como un icono de docs/prop-map.md. | `{prop}` `INSTANCE_SWAP` + `{prop}.` `BOOLEAN` (si es opcional) |
| `boolean-part` | La prop es boolean y el contrato tiene una parte opcional en anatomy con el mismo nombre (required → la parte required). | `{prop}` `BOOLEAN` |
| `boolean-look` | La prop es boolean y no enseña u oculta una parte: cambia el color, el tamaño o el ancho (como disabled, invalid, isLoading o fullWidth). | `{prop}` `VARIANT` |
| `list` | La prop es una lista (su tipo termina en [] o es Array<…>), como options. | `{prop}` `VARIANT` |
| `fixed-values` | El tipo de la prop es una lista cerrada de valores ('a' \| 'b' o 2 \| 3). | `{prop}` `VARIANT` |
| `slot` | La prop es ReactNode y es un hueco: se llama como uno de names, o es children y el contrato tiene la parte content en anatomy. | `{prop}` `BOOLEAN` |
| `text` | La prop es string o ReactNode, no es un hueco y es obligatoria. | `{prop}` `TEXT` |
| `text-optional` | La prop es string o ReactNode, no es un hueco y es opcional. | `{prop}.` `BOOLEAN` + `{prop}` `TEXT` |
| `state` | El componente tiene estados que pone el navegador (states.intrinsic del contrato). Es la única propiedad que solo existe en Figma. | `state` `VARIANT` |
| `exception` | Lo dice `figmaExceptions` del contrato. | Lo que diga la excepción |

## Badge

Contrato: `contracts/badge.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `children` | `children` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `variant` | `variant` | `VARIANT` | `neutral`, `info`, `success`, `warning`, `error` | `neutral` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `size` | `size` | `VARIANT` | `sm`, `md` | `md` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |

**Capas:** `container`, `iconStart`, `label`.

## Button

Contrato: `contracts/button.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `variant` | `variant` | `VARIANT` | `primary`, `secondary`, `ghost`, `error` | `primary` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `children` | `children.`<br>`children` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `aria-label` | — | — | — | — | `excluded` | Es un atributo de accesibilidad: lo lee el lector de pantalla y no se ve. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `iconEnd` | `iconEnd`<br>`iconEnd.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `fullWidth` | `fullWidth` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `type` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `onClick` | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| — (solo Figma) | `state` | `VARIANT` | `default`, `hover`, `focus`, `pressed` | `default` | `state` | Dibuja los estados que pone el navegador (`hover`, `active`, `focus-visible`). Solo lleva default y los que tiene el componente. |

**Capas:** `container`, `iconStart`, `label`, `iconEnd`.

## Card

Contrato: `contracts/card.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `variant` | `variant` | `VARIANT` | `outlined`, `elevated`, `filled` | `outlined` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `size` | `size` | `VARIANT` | `none`, `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `children` | `children` | `BOOLEAN` | — | — | `slot` | Es el contenido de la capa `content`: un hueco donde va otra cosa, que se pone a mano. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| `heading` (CardHeader) | `heading` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `description` (CardHeader) | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `iconStart` (CardHeader) | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `action` (CardHeader) | `action` | `BOOLEAN` | — | — | `slot` | Es un hueco donde va otra cosa, que se pone a mano. |
| `headingLevel` (CardHeader) | — | — | — | — | `exception` | Cambia el nivel del encabezado para el lector de pantalla (h2, h3…), no cómo se ve. Como variante haría cinco copias iguales de CardHeader, así que no pasa a Figma. |

**Capas:** `container`, `header`, `headerIcon`, `heading`, `description`, `action`, `content`, `footer`.

## Conversation

Contrato: `contracts/conversation.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `aria-label` | — | — | — | — | `excluded` | Es un atributo de accesibilidad: lo lee el lector de pantalla y no se ve. |
| `children` | `children` | `BOOLEAN` | — | — | `slot` | Es el contenido de la capa `content`: un hueco donde va otra cosa, que se pone a mano. |
| `author` (ConversationMessage) | `author` | `VARIANT` | `user`, `assistant` | `user` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `timestamp` (ConversationMessage) | `timestamp.`<br>`timestamp` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `isLoading` (ConversationMessage) | `isLoading` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `label` (ConversationComposer) | `label` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `placeholder` (ConversationComposer) | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `value` (ConversationComposer) | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `onChange` (ConversationComposer) | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `onSubmit` (ConversationComposer) | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `disabled` (ConversationComposer) | `disabled` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| — (solo Figma) | `state` | `VARIANT` | `default`, `focus` | `default` | `state` | Dibuja los estados que pone el navegador (`focus-visible`). Solo lleva default y los que tiene el componente. |

**Capas:** `container`, `list`, `message`, `bubble`, `authorLabel`, `content`, `timestamp`, `composer`, `field`, `submit`.

## Dialog

Contrato: `contracts/dialog.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `open` | — | — | — | — | `exception` | Con open en false el diálogo no se ve, así que no hay nada que dibujar. En Figma el diálogo se dibuja siempre abierto, en vez de una variante open con false y true. |
| `onClose` | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `heading` | `heading` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `description` | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `children` | `children` | `BOOLEAN` | — | — | `slot` | Es el contenido de la capa `content`: un hueco donde va otra cosa, que se pone a mano. |
| `footer` | `footer` | `BOOLEAN` | — | — | `slot` | Es un hueco donde va otra cosa, que se pone a mano. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |

**Capas:** `backdrop`, `container`, `header`, `heading`, `description`, `close`, `content`, `footer`.

## EmptyState

Contrato: `contracts/empty-state.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `heading` | `heading` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `headingLevel` | — | — | — | — | `exception` | Cambia el nivel del encabezado para el lector de pantalla, no cómo se ve, igual que en CardHeader. |
| `description` | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `footer` | `footer` | `BOOLEAN` | — | — | `slot` | Es un hueco donde va otra cosa, que se pone a mano. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |

**Capas:** `container`, `iconBox`, `heading`, `description`, `footer`.

## Input

Contrato: `contracts/input.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `label` | `label` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `hint` | `hint.`<br>`hint` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `invalid` | `invalid` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `errorMessage` | `errorMessage.`<br>`errorMessage` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `id` | — | — | — | — | `excluded` | Solo conecta el componente con el resto del código. |
| `required` | `required` | `BOOLEAN` | — | — | `boolean-part` | Solo enseña u oculta la capa `required`. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `type` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `placeholder` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `value` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `onChange` | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `aria-describedby` | — | — | — | — | `excluded` | Es un atributo de accesibilidad: lo lee el lector de pantalla y no se ve. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| — (solo Figma) | `state` | `VARIANT` | `default`, `focus` | `default` | `state` | Dibuja los estados que pone el navegador (`focus-within`). Solo lleva default y los que tiene el componente. |

**Capas:** `root`, `label`, `required`, `box`, `iconStart`, `field`, `error`, `hint`.

## PageHeader

Contrato: `contracts/page-header.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `heading` | `heading` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `description` | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | —<br>— | `icon` | Es un icono opcional: se elige entre los componentes de la página Icons, y la booleana con punto lo enseña u oculta. |
| `action` | `action` | `BOOLEAN` | — | — | `slot` | Es un hueco donde va otra cosa, que se pone a mano. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |

**Capas:** `container`, `iconBox`, `heading`, `description`, `action`.

## Switch

Contrato: `contracts/switch.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `label` | `label` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `checked` | `checked` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `onChange` | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `id` | — | — | — | — | `excluded` | Solo conecta el componente con el resto del código. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| — (solo Figma) | `state` | `VARIANT` | `default`, `hover`, `focus` | `default` | `state` | Dibuja los estados que pone el navegador (`hover`, `focus-visible`). Solo lleva default y los que tiene el componente. |

**Capas:** `root`, `track`, `thumb`, `label`.

## Textarea

Contrato: `contracts/textarea.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `label` | `label` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `hint` | `hint.`<br>`hint` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `invalid` | `invalid` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `errorMessage` | `errorMessage.`<br>`errorMessage` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `rows` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `maxLength` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `id` | — | — | — | — | `excluded` | Solo conecta el componente con el resto del código. |
| `required` | `required` | `BOOLEAN` | — | — | `boolean-part` | Solo enseña u oculta la capa `required`. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `boolean-look` | Es true/false y cambia cómo se ve el componente entero, sin enseñar u ocultar una sola capa. |
| `placeholder` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `value` | — | — | — | — | `excluded` | Es un atributo de HTML que el componente pasa a su elemento. |
| `onChange` | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `aria-describedby` | — | — | — | — | `excluded` | Es un atributo de accesibilidad: lo lee el lector de pantalla y no se ve. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| — (solo Figma) | `state` | `VARIANT` | `default`, `focus` | `default` | `state` | Dibuja los estados que pone el navegador (`focus`). Solo lleva default y los que tiene el componente. |

**Capas:** `root`, `label`, `required`, `field`, `error`, `hint`.

## Toast

Contrato: `contracts/toast.json`.

| Prop | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
|---|---|---|---|---|---|---|
| `children` | `children` | `TEXT` | — | — | `text` | Es un texto obligatorio: siempre se ve. |
| `heading` | `heading.`<br>`heading` | `BOOLEAN`<br>`TEXT` | —<br>— | —<br>— | `text-optional` | Es un texto opcional: la booleana con punto lo enseña u oculta. |
| `variant` | `variant` | `VARIANT` | `neutral`, `info`, `success`, `warning`, `error` | `neutral` | `fixed-values` | Tiene unos valores fijos, los mismos que en el código. |
| `onClose` | — | — | — | — | `excluded` | Es un evento: dice qué pasa, no cómo se ve. |
| `duration` | — | — | — | — | `exception` | Es un tiempo, en milisegundos, y no cambia cómo se ve el aviso: no encaja en ninguna regla. En Figma el aviso se dibuja abierto. |
| `className` | — | — | — | — | `excluded` | Solo coloca el componente en la pantalla. |
| — (solo Figma) | `state` | `VARIANT` | `default`, `hover`, `focus` | `default` | `state` | Dibuja los estados que pone el navegador (`hover`, `focus-within`). Solo lleva default y los que tiene el componente. |

**Capas:** `container`, `icon`, `heading`, `message`, `close`.
