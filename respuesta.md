Prisma tiene **cuatro componentes**. Están en `src/components/` y todos tienen su página en Storybook:

| Componente | Para qué sirve |
|---|---|
| **Button** | Botones de acción. Hay cuatro aspectos: principal, secundario, discreto (`ghost`) y peligro (`danger`). Vienen en tres tamaños y pueden llevar icono. |
| **Input** | Campo de texto. Siempre lleva su etiqueta visible y puede mostrar una ayuda, un mensaje de error y un icono. |
| **Card** | Tarjeta para agrupar contenido. Puede tener borde, sombra o fondo de color. Se completa con `CardHeader` (título, descripción, icono y un hueco a la derecha) y `CardFooter` (zona de botones). |
| **Badge** | Etiqueta pequeña de estado con cinco colores según el significado: neutro, información, correcto, aviso y problema. |

**Todavía no hay ningún componente pensado para avisar sin interrumpir.** Me refiero a un mensaje que aparece un momento en una esquina, como «Recordatorio guardado», o a una franja de aviso dentro de la pantalla. El README los incluye en lo que queda por construir («avisos, ventanas emergentes…»), pero aún no están hechos.

Con lo que hay ahora, lo que más se acerca es:

- **Badge**, para un aviso pequeño junto a lo que se avisa. Por ejemplo, una etiqueta `warning` de «Toma pendiente» en la tarjeta de un medicamento. No interrumpe nada, pero sirve para un estado corto. No vale para un mensaje con frases ni para algo que aparece y desaparece.
- **Card** con fondo de color (`filled`) y un Badge o un icono en la cabecera, para una franja de aviso fija dentro de la página. Hoy la tarjeta solo tiene un color de fondo (verde azulado), así que no puede distinguir entre información, aviso o problema.

Para este caso lo mejor es **crear un componente de aviso** (normalmente se llama *toast* o *Alert*). Tendría los mismos cinco colores que el Badge y los iconos de Tabler. Además, tendría que avisar a los lectores de pantalla sin moverles de donde están. Esto se consigue con una marca invisible en el código que les dice «lee este mensaje cuando aparezca».

No he cambiado nada en el repositorio. Puedo crear ese componente en esta rama, con su página de Storybook y su fila en `docs/componentes.md`.
