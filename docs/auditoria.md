# Auditoría del uso de Prisma

**Fecha:** 2026-12-30. **Commit auditado:** `3a62947` (main). La ha hecho la skill [`ds-audit`](../.claude/skills/ds-audit/SKILL.md), que no arregla nada: cada hallazgo dice cómo se arreglaría, y el arreglo va en otra PR.

No es [`docs/audit.md`](audit.md), la auditoría de antes de las reglas, que tiene otro formato y no se toca.

## Notas

| Categoría | Nota | Crítico | Aviso | Info |
|---|---|---|---|---|
| Uso de componentes | **C** | 0 | 5 | 2 |
| Componentes frente a HTML hecho a mano | **B** (y 100 % con componentes) | 0 | 1 | 0 |
| Tokens | **A** | 0 | 0 | 0 |
| Reglas de uso | **B** | 0 | 1 | 1 |
| Duplicados | **A** | 0 | 0 | 0 |
| **Global** | **B** | 0 | 7 | 3 |

Cada categoría tiene una A si no tiene ningún crítico ni aviso, y baja con los avisos (B y C) y con los críticos (de la D a la F); la de componentes frente a HTML es la peor entre esa y la de su porcentaje, y la global es la media, redondeada hacia abajo. Las tablas están en el paso 8 de la [skill](../.claude/skills/ds-audit/SKILL.md).

## Resumen por componente

Un hallazgo es de un componente si se arregla en él o en su contrato, o si es una imitación o un mal uso suyo.

| Componente | Crítico | Aviso | Info |
|---|---|---|---|
| Card | 0 | 1 | 2 |
| Dialog | 0 | 1 | 1 |
| PageHeader | 0 | 1 | 0 |
| Switch | 0 | 1 | 0 |
| Textarea | 0 | 1 | 0 |
| Toast | 0 | 1 | 0 |
| Badge | 0 | 0 | 0 |
| Button | 0 | 0 | 0 |
| Conversation | 0 | 0 | 0 |
| EmptyState | 0 | 0 | 0 |
| Input | 0 | 0 | 0 |
| Sin componente | 0 | 1 | 0 |

## Hallazgos

### Uso de componentes

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| U1 | `src/components/Dialog.tsx:1` | **aviso** | Ninguna pantalla usa Dialog, y su contrato es `general` (para cualquier pantalla). Solo aparece en sus historias. | Usarlo para confirmar antes de borrar la conversación (ver R10), o revisar si sobra. |
| U2 | `src/components/Switch.tsx:1` | **aviso** | Ninguna pantalla usa Switch, y su contrato es `general`. Solo aparece en sus historias. | Usarlo en la primera pantalla de ajustes, como los recordatorios. Puede no ser un problema: la única pantalla es la del asistente. |
| U3 | `src/components/Textarea.tsx:1` | **aviso** | Ninguna pantalla usa Textarea, y su contrato es `general`. Solo aparece en sus historias. | Usarlo en la primera pantalla con textos largos, como una nota de la consulta. |
| U4 | `src/components/Toast.tsx:1` | **aviso** | Ninguna pantalla usa Toast, y su contrato es `general`. Solo aparece en sus historias. | Usarlo para avisar de que la conversación se ha borrado (ver R10). |
| U7 | `src/components/Card.tsx:1` | **aviso** | Ninguna pantalla usa Card desde que el estado vacío del asistente es un EmptyState, y su contrato es `general`. Solo la usa `src/pages/Tailwind.tsx`, la página de muestra. | Nada que arreglar en Card: la usarán las pantallas con listas de citas o medicamentos. Puede no ser un problema mientras solo haya una pantalla. |
| U5 | `src/components/Card.tsx:67` | **info** | Ninguna pantalla usa CardHeader. Sí la usa 3 veces `src/pages/Tailwind.tsx`, la página de muestra de la app. | Nada, de momento: es una pieza de Card. |
| U6 | `src/components/Card.tsx:104` | **info** | Ninguna pantalla usa CardFooter. Sí la usa 2 veces `src/pages/Tailwind.tsx`, la página de muestra de la app. | Nada, de momento: es una pieza de Card. |

### Componentes frente a HTML hecho a mano

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| H9 | `src/App.tsx:58` | **aviso** | Los enlaces del menú de la app siguen hechos a mano, con forma de píldora y colores. Ya usan tokens (R8 está arreglado), pero no hay un componente. No cuenta en el porcentaje, porque App no es una pantalla. | Pedir a Prisma un componente de navegación o de enlace: el contrato de Button dice que todavía no hay enlace. |

### Tokens

Ninguno. Ninguna clase de `src/components/`, `src/screens/` ni `src/App.tsx` deja de generar estilo en el CSS compilado, y no hay clases escritas a trozos (`` `bg-${color}` ``). Para comprobar que la herramienta los encuentra, se puso a propósito `text-text-fantasma` en la pantalla: la encontró, y se quitó.

### Reglas de uso

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| R9 | `src/screens/antes.tsx:89` | **aviso** | «Borrar conversación», en el hueco `action` de PageHeader, usa `variant="error"`, como pide el contrato de Button para lo que borra algo. Pero el contrato de PageHeader dice que `action` es para «una acción secundaria (Button ghost)». Los dos contratos se contradicen, y la pantalla solo puede cumplir uno. | Cambiar el `guidelines.do` de PageHeader para que diga «Button ghost, o error si borra algo» (un cambio de contrato: lo aprueba una persona). |
| R10 | `src/screens/antes.tsx:94` | **info** | «Borrar conversación» borra todos los mensajes al momento, sin confirmar ni poder deshacer. Ninguna regla lo prohíbe, pero el contrato de Dialog dice que sirve «para confirmar antes de borrar algo». | Sugerencia: confirmar con un Dialog («¿Borrar la conversación?») o avisar con un Toast. Así se usarían también Dialog y Toast (U1 y U4). |

### Duplicados

Ninguno. La pantalla no imita ningún componente ni hace componentes dentro, y ningún componente de Prisma lleva estilos pisados.

**Los checks:** `npm run checks` pasa en main, así que ningún hallazgo repite un fallo de un check.

## Comparación con la auditoría anterior

La anterior es del 2026-12-30 (commit `1d34a4d`). Desde entonces se han fusionado los componentes PageHeader, EmptyState y Conversation (PR #66), los arreglos de la auditoría (PR #70) y Figma al día (PR #71).

| Categoría | Antes | Ahora |
|---|---|---|
| Uso de componentes | C | **C** |
| Componentes frente a HTML hecho a mano | F | **B** |
| Tokens | A | **A** |
| Reglas de uso | D | **B** |
| Duplicados | C | **A** |
| Global | D | **B** |
| Hallazgos | 1 crítico, 21 avisos y 4 info | 0 críticos, 7 avisos y 3 info |
| `src/screens/antes.tsx` con componentes | 33 % | 100 % |

**Nuevos:**

- **U7** (aviso): ninguna pantalla usa Card, desde que el estado vacío es un EmptyState.
- **R9** (aviso): los contratos de PageHeader y Button se contradicen sobre el botón de borrar del hueco action.
- **R10** (info): «Borrar conversación» borra sin confirmar ni poder deshacer.

**Arreglados (19):**

- **H1** (aviso): la caja del icono del estado vacío es ahora la de EmptyState (PR #66).
- **H2** (aviso): el título del estado vacío es el de EmptyState (PR #66).
- **H3** (info): la frase del estado vacío es la de EmptyState (PR #66).
- **H4** (aviso): las burbujas son ConversationMessage (PR #66).
- **H5** (info): la hora del mensaje es la de ConversationMessage (PR #66).
- **H6** (aviso): el historial es Conversation (PR #66).
- **H7** (aviso): «El asistente está escribiendo…» es un ConversationMessage con isLoading (PR #66).
- **H8** (aviso): la barra para escribir es ConversationComposer (PR #66).
- **R1** (crítico): «Borrar conversación» usa variant="error" (PR #70).
- **R2** (aviso): el estado vacío ya no es una Card filled, sino un EmptyState (PR #66).
- **R3** (aviso): el contrato de Button tiene una excepción para las sugerencias de una conversación (PR #70).
- **R4** (aviso): el campo de mensaje tiene un ejemplo, «¿Cuándo es mi próxima cita?», y no una instrucción (PR #70).
- **R5** (aviso): el contrato de Input dice «usa Textarea» (PR #70).
- **R6** (aviso): el contrato de Badge dice cuándo usar Toast (PR #70).
- **R7** (aviso): el contrato de Card dice cuándo usar Toast (PR #70).
- **R8** (aviso): el menú de la app usa los espacios, radios y estilos de texto de los tokens (PR #70).
- **D1** (aviso): el estado vacío hecho en la pantalla es ahora EmptyState (PR #66).
- **D2** (aviso): la burbuja hecha en la pantalla es ahora ConversationMessage (PR #66).
- **D3** (aviso): la cabecera copiada de CardHeader es ahora PageHeader (PR #66).

**Siguen (7):** U1, U2, U3, U4, U5, U6, H9.

## Uso por pantalla

El porcentaje son los elementos de Prisma entre los de Prisma más los hechos a mano. La estructura (contenedores sin aspecto propio) y los iconos de Tabler no cuentan.

| Pantalla | Con componentes | De Prisma | A mano | Estructura |
|---|---|---|---|---|
| `src/screens/antes.tsx` | 100 % | 9 | 0 | 1 |
| **Total** | **100 %** | 9 | 0 | 1 |

`src/pages/Tailwind.tsx` no cuenta: es la página de muestra de la app, no una pantalla.

### Dónde se usa cada componente

Las veces que aparece en el código (un componente dentro de un `map` cuenta una vez, aunque se pinte varias). Las historias y los tests no cuentan.

| Componente | Pieza | Uso (`usage.scope`) | Pantallas | Dentro de otros componentes | Página de muestra |
|---|---|---|---|---|---|
| Badge | Badge | general | `src/screens/antes.tsx` (1) | — | 8 |
| Button | Button | general | `src/screens/antes.tsx` (2) | Conversation (1), Dialog (1), Toast (1) | 13 |
| Card | Card | general | — | — | 3 |
| Card | CardHeader | general | — | — | 3 |
| Card | CardFooter | general | — | — | 2 |
| Conversation | Conversation | specific | `src/screens/antes.tsx` (1) | — | — |
| Conversation | ConversationMessage | specific | `src/screens/antes.tsx` (2) | — | — |
| Conversation | ConversationComposer | specific | `src/screens/antes.tsx` (1) | — | — |
| Dialog | Dialog | general | — | — | — |
| EmptyState | EmptyState | general | `src/screens/antes.tsx` (1) | — | — |
| Input | Input | general | — | Conversation (1) | 5 |
| PageHeader | PageHeader | general | `src/screens/antes.tsx` (1) | — | — |
| Switch | Switch | general | — | — | — |
| Textarea | Textarea | general | — | — | — |
| Toast | Toast | general | — | — | — |

**Sin usar en ninguna pantalla:** Card, Dialog, Switch, Textarea, Toast (todos son `general`), y las piezas CardHeader y CardFooter.

## Fricción

Los componentes ordenados de más a menos hallazgos, sin los de info. El tipo dice por qué ha pasado: **falta documentación** (el contrato no dice cuándo se usa, o dice algo que ya no es cierto), **API confusa** (las props o los valores llevan a error, o falta una variante) o **falta un componente** (se hace a mano porque Prisma no lo tiene).

| Componente | Hallazgos | Cuáles, y su tipo |
|---|---|---|
| Card | 1 | U7: falta documentación |
| Dialog | 1 | U1: falta documentación |
| PageHeader | 1 | R9: falta documentación |
| Sin componente | 1 | H9: falta un componente |
| Switch | 1 | U2: falta documentación |
| Textarea | 1 | U3: falta documentación |
| Toast | 1 | U4: falta documentación |

**Por tipo:** 6 de «falta documentación», 1 de «falta un componente».

## Anexo: el primer repaso, comprobado en los archivos

Lo que decían `docs/relaciones.json` y la herramienta `inventario.mjs` antes de abrir los archivos, y lo que había de verdad.

| # | Primer repaso | Al abrir el archivo | Resultado |
|---|---|---|---|
| 1 | Dialog, Switch, Textarea, Toast y Card no se usan en ninguna pantalla. | Solo salen en sus historias y sus tests; Card, además, en la página de muestra `src/pages/Tailwind.tsx`. | ✅ Cierto (U1 a U4 y U7) |
| 2 | Input no está en ninguna pantalla, pero va dentro de Conversation. | Es el campo de ConversationComposer (`Conversation.tsx:145`), así que llega a la pantalla del asistente. | ✅ Cierto: no es un componente sin usar |
| 3 | Button sale 2 veces en la pantalla, y dentro de Conversation, Dialog y Toast. | En el código son 2; en pantalla se ven 4 con la conversación vacía (las 3 sugerencias y Enviar) y 2 con mensajes. | ⚠️ En parte: cuenta lo escrito, no lo que se ve |
| 4 | `antes.tsx` está al 100 %: 9 de Prisma, 0 a mano y 1 de estructura. | El único elemento de HTML es el contenedor de la pantalla, solo con clases de colocación. | ✅ Cierto |
| 5 | Ningún candidato a imitación, ni componentes con estilos pisados. | La pantalla no tiene ningún `className` en los componentes de Prisma. | ✅ Cierto |
| 6 | Ninguna clase fantasma. | Tampoco hay clases escritas a trozos. | ✅ Cierto |
| 7 | Revisar `<Button variant="error" size="sm">` (línea 89). | Cumple Button, pero choca con PageHeader, que pide Button ghost en `action`; y borra sin confirmar. | ✅ Cierto (R9 y R10) |
| 8 | Revisar `<Button variant="secondary">` de las sugerencias (línea 111). | Cumplen la excepción nueva del contrato de Button. | ❌ Sin problema |
| 9 | Revisar PageHeader, Badge, Conversation, EmptyState, ConversationMessage y ConversationComposer. | Cumplen sus contratos: un solo `h1`, el EmptyState en `h2`, el aviso «está escribiendo» con `isLoading` en un mensaje del asistente y un ejemplo en el campo. | ❌ Sin problema |

**Solo se encontró abriendo los contratos:** que PageHeader y Button se contradicen sobre el botón de borrar (R9). La herramienta no compara contratos entre sí.
