# Mapa de props

Qué nombre lleva cada prop y cada valor de `variant` en los componentes de Prisma, y qué nombres están prohibidos. El objetivo es que **un mismo significado tenga siempre el mismo nombre**, en todos los componentes, en sus contratos (`contracts/`) y en Figma.

**La regla para elegir:** se usa siempre el nombre que una persona o un agente de IA escribiría sin pensar, el más habitual en React y en las librerías conocidas. Los sinónimos se prohíben, aunque sean igual de buenos, para que nadie tenga que adivinar.

> **Estado:** este mapa es la fuente de los nombres que decide el [ADR-002](adr/002-api.md), que sustituye a la tabla de vocabulario del principio P5 del [ADR-001](adr/001-alcance.md).

---

## 1. Vocabulario

| Correcto | Prohibido | Notas |
|---|---|---|
| `variant` | `kind`, `appearance`, `intent`, `color`, `type` | Elige el aspecto del componente. Sus valores están en la sección 2. `type` está prohibido porque ya es un atributo de HTML con otro significado (sección 3). |
| `size` | `padding`, `scale`, `dimension` | Elige la talla: `sm`, `md`, `lg`. Vale también cuando lo que cambia es el espacio interior, como en Card, que además tiene `none`. |
| `isLoading` | `loading`, `busy`, `pending` | Booleana. Mientras es `true`, el componente enseña que está trabajando y no se puede usar. Ningún componente la tiene todavía. |
| `disabled` | `isDisabled`, `inactive` | Booleana. Es el atributo de HTML, así que no lleva `is`, aunque `isLoading` sí. |
| `checked` | `isChecked`, `on`, `active`, `toggled`, `selected` | Booleana. Si un interruptor o una casilla está activado, como Switch. Es el atributo de HTML, así que no lleva `is`. Se cambia con `onChange`, y el nuevo valor está en `event.target.checked`. |
| `invalid` | `isInvalid`, `hasError`, `error` (como booleana) | Booleana. Marca el campo como no válido: borde rojo y `aria-invalid`. Va junto con `errorMessage`. En Input, si no se pone, el campo es no válido cuando tiene `errorMessage`. |
| `errorMessage` | `error`, `errorText`, `helperText` (para el error) | Texto del error que se enseña debajo del campo y que lee el lector de pantalla. |
| `onClick` | `onPress`, `onTap`, `onAction` | Lo que pasa al pulsar, con el ratón, con Enter o con Espacio. |
| `onSubmit` | `onSend`, `onSave`, `onConfirm` | Lo que pasa al enviar un formulario. |
| `onChange` | `onValueChange`, `onUpdate`, `onInput` | Lo que pasa cuando cambia el valor de un campo. |
| `label` | `text`, `caption`, `name`, `title` | Nombre visible de un campo, que es también su nombre para el lector de pantalla. `name` y `title` son atributos de HTML con otro significado (sección 3). |
| `heading` | `title`, `header`, `headline` | Encabezado visible de una tarjeta o de una sección, como el de CardHeader. No se llama `title` porque `title` es un atributo de HTML (sección 3). Su nivel (`h2`, `h3`…) se elige con `headingLevel`. |
| `description` | `subtitle`, `subheading`, `body` | Texto corto que explica el encabezado, debajo de él (CardHeader, Dialog). |
| `footer` | `actions`, `buttons`, `bottom` | Hueco al final de un componente para sus botones, como el pie de un Dialog. |
| `onClose` | `onDismiss`, `onCancel`, `onHide` | Lo que pasa al cerrar: con el botón de cerrar, con Esc o cuando un aviso se cierra solo. Quien usa el componente quita el componente o pone `open` en `false`. |
| `duration` | `timeout`, `delay`, `autoHideDuration`, `autoClose` | Milisegundos que tarda en cerrarse solo un aviso (Toast). `null` para que no se cierre solo. |
| `children` | `content`, `text`, `body` | Lo que va dentro del componente, como el texto de un botón o de una etiqueta. |
| `iconStart` | `iconPosition`, `leftIcon`, `startIcon`, `iconLeft` | Icono **delante** del texto. Se dice *start* y no *left* porque en los idiomas que se escriben de derecha a izquierda va a la derecha. Un componente con un solo icono, como Input, Badge o CardHeader, también lo llama `iconStart`, para que sea el mismo nombre en todos. |
| `iconEnd` | `iconPosition`, `rightIcon`, `endIcon`, `iconRight` | Icono **detrás** del texto. |
| `fullWidth` | `block`, `fluid`, `wide`, `stretch` | Booleana. El componente ocupa todo el ancho de su contenedor, como un Button en una pantalla estrecha. |
| `headingLevel` | `level`, `as`, `headingTag`, `titleLevel` | Nivel del encabezado (`2` a `6`), como el de CardHeader. Elige cómo se organiza el contenido, no el tamaño de la letra (`docs/accesibilidad.md`, regla 4). |
| `action` | `trailing`, `extra`, `aside` | Hueco a la derecha de un encabezado para una sola pieza, como una etiqueta o un botón, en CardHeader. Para los botones del final de un componente se usa `footer`. |
| `hint` | `help`, `helpText`, `note` | Texto de ayuda debajo de un campo, que dice qué escribir (Input, Textarea). Para el error se usa `errorMessage`. |
| `author` | `sender`, `from`, `owner` | Quién escribe un mensaje, como en ConversationMessage (`user` o `assistant`). No se llama `role` porque `role` es un atributo de HTML con otro significado (sección 3). |
| `timestamp` | `time`, `date`, `sentAt` | La hora de un mensaje, ya escrita, como «10:42» (ConversationMessage). |

---

## 2. Valores de `variant`

| Correcto | Prohibido | Notas |
|---|---|---|
| `primary` | `brand`, `main` | La acción principal de la pantalla. Usa los tokens del rol **`primary`**: el verde de la marca, que en otros sitios se llama *brand*. Por ejemplo, `component.button.background.primary…` → `semantic.color.background.primary…`. |
| `secondary` | `outline`, `default` | Una alternativa a la acción principal, con borde y sin color de marca. Usa los tokens del rol **`neutral`**: fondo, texto y borde neutros. |
| `ghost` | `tertiary`, `text`, `link`, `subtle` | Una acción discreta, sin fondo en reposo. Usa el texto del rol **`primary`** y los fondos del rol **`neutral`** al pasar el ratón y al pulsar. |
| `error` | `danger`, `destructive` | Una acción que borra algo o un problema. Usa los tokens del rol **`danger`**: el rojo. `danger` era el valor de `variant` en Button y en Badge, y sigue siendo el nombre del rol en los tokens semánticos. Como valor de `variant` queda prohibido. Los tokens de componente de esta variante ya se llaman `…error…` (por ejemplo, `component.button.background.error…`) y apuntan a los semánticos `…danger…`. |

Estos cuatro valores son los de **énfasis**, los que eligen lo importante que es una acción. Los valores de intención de Badge (`neutral`, `info`, `success` y `warning`) y los de superficie de Card (`outlined`, `elevated` y `filled`) no entran en este mapa todavía.

---

## 3. Excepciones

### Atributos de HTML

Los atributos de HTML **no se renombran**. Si un componente pasa el atributo a su elemento, se llama igual que en HTML, aunque no siga el estilo del resto del mapa. Así funcionan como espera cualquiera que conozca HTML y React.

| Atributo | Para qué |
|---|---|
| `type` | Tipo de botón (`button`, `submit`) o de campo (`text`, `email`…) |
| `name` | Nombre del campo al enviar un formulario |
| `title` | Texto emergente del navegador |
| `id` | Identificador del elemento |
| `value`, `defaultValue` | Valor de un campo |
| `rows`, `maxLength` | Alto en líneas y número máximo de caracteres de un área de texto |
| `checked` | Si un interruptor o una casilla está activado |
| `open` | Si un diálogo está abierto |
| `placeholder` | Texto de ejemplo de un campo vacío |
| `required` | Campo obligatorio |
| `disabled` | Elemento desactivado (también está en la sección 1) |
| `autoComplete` | Qué puede rellenar solo el navegador |
| `href`, `target` | Destino de un enlace |
| `alt` | Texto alternativo de una imagen |
| `role`, `tabIndex` | Papel para el lector de pantalla y orden con Tab |
| `aria-*` | Atributos de accesibilidad, como `aria-label` |
| `data-*` | Datos propios |
| `className`, `style` | Clases y estilos, solo para colocar el componente |

**Ningún componente usa el nombre de un atributo de HTML para otra cosa.** Por ejemplo, una prop que se llame `title` tiene que ser el texto emergente, no el título visible de una tarjeta.

### Iconos en Figma

En Figma, un icono que se puede quitar lleva **dos propiedades**:

| Propiedad | Tipo | Para qué |
|---|---|---|
| `iconStart` | Cambio de instancia | Elige qué icono va |
| `iconStart.` | Booleana | Enseña o esconde el icono |

La booleana se llama igual que el icono, con un **punto** al final. Figma no deja que dos propiedades del mismo componente tengan el mismo nombre, y el punto las distingue sin inventar un nombre nuevo (como `showIconStart` o `hasIcon`). Lo mismo con `iconEnd` e `iconEnd.`.

En el código no hace falta la booleana: el icono aparece si se pasa `iconStart` y no aparece si no se pasa.
