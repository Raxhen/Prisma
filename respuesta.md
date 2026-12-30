Ahora mismo Prisma tiene **cuatro componentes** (están en `src/components/`, y los cuatro tienen su página en Storybook):

| Componente | Para qué sirve |
|---|---|
| **Button** | Botones. Hay cuatro estilos: principal, secundario, discreto (`ghost`) y peligro. |
| **Input** | Campos de texto, con su etiqueta, una ayuda y un mensaje de error. |
| **Card** | Tarjetas para agrupar contenido. Trae una cabecera (`CardHeader`) y un pie (`CardFooter`). |
| **Badge** | Etiquetas pequeñas de estado en cinco colores: neutro, información, correcto, aviso y problema. |

**Para avisar al usuario sin interrumpirle, ninguno de los cuatro sirve de verdad.**

- Un aviso así necesita dos cosas: que se vea sin tapar la pantalla, y que el lector de pantalla lo lea en voz alta en cuanto aparece, sin quitar a la persona de lo que está haciendo.
- **Badge** es lo más parecido, porque tiene los colores de «información» y «aviso» (`info`, `warning`). Pero es una etiqueta fija y pequeña, pensada para marcar el estado de algo, por ejemplo «Pendiente» en una cita. Cuando aparece, el lector de pantalla no lo anuncia, así que una persona que no ve la pantalla no se enteraría.
- Juntar una **Card** de fondo de color (`variant="filled"`) con un **Badge** daría algo que parece un aviso, pero tendría el mismo problema. Además, sería justo lo que la auditoría de `docs/audit.md` señala como un error: piezas hechas a mano en vez de un componente del sistema.

El README ya incluye los «avisos» entre los componentes básicos que faltan por construir. Mi recomendación es crear ese componente: un **Toast** (un aviso pequeño que aparece en una esquina y se va solo) o un **Alert** (un aviso que se queda dentro de la página). Se marcaría como «aviso educado» (`role="status"` con `aria-live="polite"`), que es lo que indica al lector de pantalla que lo lea cuando la persona haga una pausa, sin cortarla.

Si quieres, lo creo en esta rama con su página de Storybook y lo añado a la tabla de `docs/componentes.md`.
