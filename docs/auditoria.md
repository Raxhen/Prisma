# Auditoría del uso de Prisma

**Fecha:** 2026-12-30. **Commit auditado:** `1d34a4d` (main). La ha hecho la skill [`ds-audit`](../.claude/skills/ds-audit/SKILL.md), que no arregla nada: cada hallazgo dice cómo se arreglaría, y el arreglo va en otra PR.

No es [`docs/audit.md`](audit.md), la auditoría de antes de las reglas, que tiene otro formato y no se toca.

## Notas

| Categoría | Nota | Crítico | Aviso | Info |
|---|---|---|---|---|
| Uso de componentes | **C** | 0 | 4 | 2 |
| Componentes frente a HTML hecho a mano | **F** (y 33 % con componentes) | 0 | 7 | 2 |
| Tokens | **A** | 0 | 0 | 0 |
| Reglas de uso | **D** | 1 | 7 | 0 |
| Duplicados | **C** | 0 | 3 | 0 |
| **Global** | **D** | 1 | 21 | 4 |

Cada categoría tiene una A si no tiene ningún crítico ni aviso, y baja con los avisos (B y C) y con los críticos (de la D a la F); la de componentes frente a HTML es la peor entre esa y la de su porcentaje, y la global es la media, redondeada hacia abajo. Las tablas están en el paso 8 de la [skill](../.claude/skills/ds-audit/SKILL.md).

## Resumen por componente

Un hallazgo es de un componente si se arregla en él o en su contrato, o si es una imitación o un mal uso suyo.

| Componente | Crítico | Aviso | Info |
|---|---|---|---|
| Button | 1 | 1 | 0 |
| Card | 0 | 3 | 2 |
| Input | 0 | 2 | 0 |
| Badge | 0 | 1 | 0 |
| Dialog | 0 | 1 | 0 |
| Switch | 0 | 1 | 0 |
| Textarea | 0 | 1 | 0 |
| Toast | 0 | 1 | 0 |
| Sin componente | 0 | 10 | 2 |

## Hallazgos

### Uso de componentes

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| U1 | `src/components/Dialog.tsx:1` | **aviso** | Ninguna pantalla usa Dialog, y su contrato es `general` (para cualquier pantalla). Solo aparece en sus historias. | Usarlo donde haga falta confirmar algo, como antes de «Borrar conversación», o revisar si sobra. |
| U2 | `src/components/Switch.tsx:1` | **aviso** | Ninguna pantalla usa Switch, y su contrato es `general`. Solo aparece en sus historias. | Usarlo en la primera pantalla de ajustes, como los recordatorios. Puede no ser un problema: la única pantalla es la del asistente. |
| U3 | `src/components/Textarea.tsx:1` | **aviso** | Ninguna pantalla usa Textarea, y su contrato es `general`. El contrato de Input todavía dice que Prisma no tiene un área de texto (ver R5). | Poner al día el contrato de Input (lo aprueba una persona) y usar Textarea para los textos largos. |
| U4 | `src/components/Toast.tsx:1` | **aviso** | Ninguna pantalla usa Toast, y su contrato es `general`. Los contratos de Badge y Card todavía dicen que Prisma no tiene un componente de aviso (ver R6 y R7). | Poner al día esos contratos (lo aprueba una persona) y usar Toast para avisar, por ejemplo, de que la conversación se ha borrado. |
| U5 | `src/components/Card.tsx:67` | **info** | Ninguna pantalla usa CardHeader. En `antes.tsx` solo sale en un comentario (línea 129). Sí la usa 3 veces `src/pages/Tailwind.tsx`, la página de muestra de la app. | Nada, de momento: es una pieza de Card. Ver D3. |
| U6 | `src/components/Card.tsx:104` | **info** | Ninguna pantalla usa CardFooter. Sí la usa 2 veces `src/pages/Tailwind.tsx`, la página de muestra de la app. | Nada, de momento: es una pieza de Card. |

### Componentes frente a HTML hecho a mano

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| H1 | `src/screens/antes.tsx:42` | **aviso** | Caja del icono del estado vacío, hecha a mano con fondo, radio y color. | Usar el componente de estado vacío cuando exista (EmptyState, propuesto en la PR #66). |
| H2 | `src/screens/antes.tsx:45` | **aviso** | Título del estado vacío (`h2`) con su estilo de texto escrito en la pantalla. | Lo mismo que H1: el título va dentro del componente de estado vacío. |
| H3 | `src/screens/antes.tsx:48` | **info** | Frase del estado vacío con su estilo de texto escrito en la pantalla. | Lo mismo que H1. |
| H4 | `src/screens/antes.tsx:67` | **aviso** | Burbuja de mensaje hecha a mano: fondo, borde, radio y color según quién escribe. La herramienta decía que parecía una Card, pero no lo es: es una burbuja, y el contrato de Card pide no usar Card para eso. | Usar un componente de mensaje cuando exista (ConversationMessage, propuesto en la PR #66). |
| H5 | `src/screens/antes.tsx:76` | **info** | Hora del mensaje con su estilo de texto escrito en la pantalla. | Lo mismo que H4. |
| H6 | `src/screens/antes.tsx:155` | **aviso** | Historial de mensajes hecho a mano: fondo y anillo de foco (bien hecho con `focus-ring-primary`). | Usar un componente de historial cuando exista (Conversation, propuesto en la PR #66). |
| H7 | `src/screens/antes.tsx:171` | **aviso** | Aviso «El asistente está escribiendo…»: una tercera burbuja, con los estilos copiados de la del asistente. | Usar el componente de mensaje con un estado de carga (isLoading de ConversationMessage, PR #66). |
| H8 | `src/screens/antes.tsx:181` | **aviso** | Barra para escribir hecha a mano: borde de arriba y fondo. | Usar un componente de barra para escribir cuando exista (ConversationComposer, PR #66). |
| H9 | `src/App.tsx:58` | **aviso** | Los enlaces del menú de la app están hechos a mano, con forma de píldora y colores. No cuenta en el porcentaje, porque App no es una pantalla. | Pedir a Prisma un componente de navegación o de enlace: el contrato de Button dice que todavía no hay enlace. |

### Tokens

Ninguno. Ninguna clase de `src/components/`, `src/screens/` ni `src/App.tsx` deja de generar estilo en el CSS compilado, y no hay clases escritas a trozos (`` `bg-${color}` ``). Para comprobar que la herramienta los encuentra, se puso a propósito `text-text-fantasma` en la pantalla: la encontró, y se quitó.

### Reglas de uso

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| R1 | `src/screens/antes.tsx:139` | **crítico** | «Borrar conversación» usa `variant="ghost"`. El contrato de Button lo prohíbe: una acción que borra algo es `error`. Quien usa la app no ve que la acción borra. | Usar `variant="error"`. Si hace falta un botón de borrar más discreto, pedir a Prisma una variante (lo aprueba una persona). |
| R2 | `src/screens/antes.tsx:41` | **aviso** | El estado vacío usa `<Card variant="filled">` para destacar. El contrato de Card pide no elegir la variante por cómo se ve (`filled` no sirve para destacar) y no usar Card para crear otra pieza, como un estado vacío. | Usar el componente de estado vacío cuando exista (EmptyState, PR #66), sin Card. |
| R3 | `src/screens/antes.tsx:53` | **aviso** | Los botones de sugerencias no siguen las reglas de texto de Button: no empiezan por un verbo y tienen más de tres palabras («¿Cuándo es mi próxima revisión?»). Son frases para enviar, no acciones. | Decidir si las sugerencias son otro componente o una excepción en el contrato de Button (lo aprueba una persona). |
| R4 | `src/screens/antes.tsx:187` | **aviso** | El placeholder «Escribe aquí…» es una instrucción. El contrato de Input pide que sea un ejemplo («nombre@ejemplo.com»), o que no haya. | Quitar el placeholder o poner un ejemplo, como «¿Cuándo es mi próxima cita?». |
| R5 | `contracts/input.json:8` | **aviso** | El contrato de Input dice que para textos largos «hace falta un área de texto. Prisma todavía no la tiene», pero Textarea existe. Su propio `guidelines.dont` ya dice «usa Textarea». | Cambiar la frase para que diga «usa Textarea» (un cambio de contrato: lo aprueba una persona). |
| R6 | `contracts/badge.json:11` | **aviso** | El contrato de Badge dice que para avisos «hace falta un componente de aviso. Prisma todavía no lo tiene», pero Toast existe. | Cambiar la frase para que diga «usa Toast» (lo aprueba una persona). |
| R7 | `contracts/card.json:10` | **aviso** | El contrato de Card dice lo mismo que el de Badge: que falta un componente de aviso, y Toast existe. | Cambiar la frase para que diga «usa Toast» (lo aprueba una persona). |
| R8 | `src/App.tsx:53` | **aviso** | El menú y la página «no existe» usan tamaños de letra, espacios y radios de Tailwind en vez de tokens: `font-bold` (línea 53), `px-4`, `py-2`, `rounded-full`, `text-sm` y `font-medium` (61), y `text-2xl` y `font-semibold` (81). Pasa los checks, porque raw-values solo busca colores de la paleta, hex y valores entre corchetes. | Usar los estilos de texto, los espacios y los radios de los tokens, como `text-label`, `px-space-lg` y `rounded-radius-full`. |

### Duplicados

| # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
|---|---|---|---|---|
| D1 | `src/screens/antes.tsx:38` | **aviso** | `function EmptyState` está hecho dentro de la pantalla. Prisma no tiene un componente de estado vacío. | Crear el componente en Prisma (EmptyState, propuesto en la PR #66) y usarlo aquí. |
| D2 | `src/screens/antes.tsx:63` | **aviso** | `function MessageBubble` está hecho dentro de la pantalla. Prisma no tiene un componente de mensaje. | Crear el componente en Prisma (ConversationMessage, PR #66) y usarlo aquí. |
| D3 | `src/screens/antes.tsx:130` | **aviso** | La cabecera de la pantalla (líneas 130 a 137) copia CardHeader: caja de icono, título y frase. El comentario de la línea 129 dice que CardHeader siempre usa un `h3`; eso ya no es así (tiene `headingLevel`), pero sigue sin admitir el `h1` del título de una pantalla. | Crear un componente de cabecera de pantalla (PageHeader, PR #66), o dejar que CardHeader admita el nivel 1 (un cambio de contrato: lo aprueba una persona). |

**Los checks:** `npm run checks` pasa en main, así que ningún hallazgo repite un fallo de un check.

## Comparación con la auditoría anterior

Es la primera auditoría de esta skill: no hay ninguna anterior con la que comparar. La próxima se comparará con esta.

## Uso por pantalla

El porcentaje son los elementos de Prisma entre los de Prisma más los hechos a mano. La estructura (contenedores sin aspecto propio) y los iconos de Tabler no cuentan.

| Pantalla | Con componentes | De Prisma | A mano | Estructura |
|---|---|---|---|---|
| `src/screens/antes.tsx` | 33 % | 6 | 12 | 10 |
| **Total** | **33 %** | 6 | 12 | 10 |

`src/pages/Tailwind.tsx` no cuenta: es la página de muestra de la app, no una pantalla.

### Dónde se usa cada componente

Las veces que aparece en el código (un componente dentro de un `map` cuenta una vez, aunque se pinte varias). Las historias y los tests no cuentan.

| Componente | Pieza | Uso (`usage.scope`) | Pantallas | Dentro de otros componentes | Página de muestra |
|---|---|---|---|---|---|
| Badge | Badge | general | `src/screens/antes.tsx` (1) | — | 8 |
| Button | Button | general | `src/screens/antes.tsx` (3) | Dialog (1), Toast (1) | 13 |
| Card | Card | general | `src/screens/antes.tsx` (1) | — | 3 |
| Card | CardHeader | general | — | — | 3 |
| Card | CardFooter | general | — | — | 2 |
| Dialog | Dialog | general | — | — | — |
| Input | Input | general | `src/screens/antes.tsx` (1) | — | 5 |
| Switch | Switch | general | — | — | — |
| Textarea | Textarea | general | — | — | — |
| Toast | Toast | general | — | — | — |

**Sin usar en ninguna pantalla:** Dialog, Switch, Textarea, Toast (los cuatro son `general`), y las piezas CardHeader y CardFooter.

## Fricción

Los componentes ordenados de más a menos hallazgos, sin los de info. El tipo dice por qué ha pasado: **falta documentación** (el contrato no dice cuándo se usa, o dice algo que ya no es cierto), **API confusa** (las props o los valores llevan a error, o falta una variante) o **falta un componente** (se hace a mano porque Prisma no lo tiene).

| Componente | Hallazgos | Cuáles, y su tipo |
|---|---|---|
| Sin componente | 10 | H1: falta un componente; H2: falta un componente; H4: falta un componente; H6: falta un componente; H7: falta un componente; H8: falta un componente; H9: falta un componente; R8: falta documentación; D1: falta un componente; D2: falta un componente |
| Card | 3 | R2: falta un componente; R7: falta documentación; D3: API confusa |
| Button | 2 | R1: API confusa; R3: falta un componente |
| Input | 2 | R4: falta documentación; R5: falta documentación |
| Badge | 1 | R6: falta documentación |
| Dialog | 1 | U1: falta documentación |
| Switch | 1 | U2: falta documentación |
| Textarea | 1 | U3: falta documentación |
| Toast | 1 | U4: falta documentación |

**Por tipo:** 11 de «falta un componente», 9 de «falta documentación», 2 de «API confusa».

## Anexo: el primer repaso, comprobado en los archivos

Lo que decían `docs/relaciones.json` y la herramienta `inventario.mjs` antes de abrir los archivos, y lo que había de verdad.

| # | Primer repaso | Al abrir el archivo | Resultado |
|---|---|---|---|
| 1 | Dialog, Switch, Textarea y Toast no se usan en ninguna pantalla. | Solo salen en sus historias y sus tests. | ✅ Cierto (U1 a U4) |
| 2 | CardHeader y CardFooter no se usan en ningún sitio. | Ninguna pantalla los usa, pero `src/pages/Tailwind.tsx` sí (3 y 2 veces). Ni `relaciones.json` ni la herramienta miran `src/pages/`. | ⚠️ En parte (U5 y U6) |
| 3 | Button se usa 3 veces en `antes.tsx`. | Son 3 en el código, pero las sugerencias salen de un `map`: en pantalla se ven 4 botones con la conversación vacía, y 2 con mensajes. | ⚠️ En parte |
| 4 | Button va dentro de Dialog y de Toast, una vez en cada uno. | Es el botón de cerrar (`Dialog.tsx:99` y `Toast.tsx:93`). | ✅ Cierto |
| 5 | `antes.tsx` está hecha en un 33 % con componentes: 6 de Prisma y 12 a mano. | Los 12 son HTML con aspecto propio. | ✅ Cierto (H1 a H8, D3) |
| 6 | `antes.tsx:42`: un `<span>` que parece un Badge. | Es la caja del icono del estado vacío, no una etiqueta. | ❌ Falso como imitación; es HTML a mano (H1) |
| 7 | `antes.tsx:67`: un `<div>` que parece una Card. | Es la burbuja de un mensaje; el contrato de Card pide no usar Card para eso. | ❌ Falso como imitación; es HTML a mano (H4) |
| 8 | `antes.tsx:131`: un `<span>` que parece un Badge. | Es la caja del icono de la cabecera, que copia CardHeader. | ❌ Falso como Badge; es parte de D3 |
| 9 | `antes.tsx:163`: EmptyState está hecho fuera de Prisma. | Es `function EmptyState` (línea 38), y Prisma no tiene ese componente. | ✅ Cierto (D1) |
| 10 | `antes.tsx:167`: MessageBubble está hecho fuera de Prisma. | Es `function MessageBubble` (línea 63), y Prisma no lo tiene. | ✅ Cierto (D2) |
| 11 | Ninguna clase fantasma. | Tampoco hay clases escritas a trozos. | ✅ Cierto |
| 12 | Ningún componente de Prisma con estilos pisados. | Los `className` de Card (`w-full max-w-md text-center`) e Input (`flex-1`) solo colocan. | ✅ Cierto |
| 13 | Revisar `<Card variant="filled">` (línea 41). | Se elige `filled` para destacar un estado vacío. | ✅ Cierto (R2) |
| 14 | Revisar `<Button variant="secondary">` (línea 53). | Los textos de las sugerencias no siguen las reglas de texto de Button. | ✅ Cierto (R3) |
| 15 | Revisar `<Button variant="ghost" size="sm">` (línea 139). | «Borrar conversación» borra algo, y tendría que ser `error`. | ✅ Cierto (R1, el único crítico) |
| 16 | Revisar `<Badge variant="info">` (línea 149). | «En pruebas» solo informa: `info` es lo correcto. | ❌ Sin problema |
| 17 | Revisar `<Input placeholder="Escribe aquí…">` (línea 185). | El placeholder es una instrucción, no un ejemplo. | ✅ Cierto (R4) |
| 18 | Revisar `<Button type="submit">` (línea 193). | Lleva `type="submit"` y el mismo tamaño que el Input, como pide el contrato. | ❌ Sin problema |

**Solo se encontraron abriendo los archivos**, porque el primer repaso no los ve: los contratos de Input, Badge y Card, que dicen que faltan componentes que ya existen (R5 a R7); los valores de Tailwind y los enlaces hechos a mano de `src/App.tsx` (R8 y H9); y que la cabecera de la pantalla copia CardHeader (D3).
