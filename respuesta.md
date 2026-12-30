Prisma tiene ahora mismo **4 componentes** (están en `src/components/`):

| Componente | Para qué sirve | Opciones principales |
|---|---|---|
| **Button** | Botón para hacer una acción | Aspectos `primary`, `secondary`, `ghost`, `danger`; tamaños `sm`, `md`, `lg`; iconos; ancho completo |
| **Input** | Campo de texto con su título | Título obligatorio, texto de ayuda, mensaje de error, icono, tamaños `sm`, `md`, `lg` |
| **Card** | Tarjeta que agrupa contenido | Con borde, con sombra o con fondo de color; se completa con **CardHeader** (título, descripción, icono y un hueco a la derecha) y **CardFooter** (zona de botones) |
| **Badge** | Etiqueta pequeña de estado | Colores `neutral`, `info`, `success`, `warning`, `danger`; dos tamaños; icono |

**Para avisar sin interrumpir, ninguno sirve del todo.** Prisma todavía no tiene un componente de aviso, ni fijo dentro de la página ni de los que aparecen un momento y se van solos. El README lo incluye en lo que falta por construir ("avisos").

Mientras no exista, esto es lo que se puede hacer:

- **Para marcar un estado corto, usaría Badge.** Por ejemplo, un `warning` que diga "Toma pendiente" en el título de una tarjeta, con `<CardHeader action={<Badge …/>}>`. Se ve, pero no corta lo que está haciendo la persona.
- **Para un mensaje con frase completa, Badge se queda corto.** Es una etiqueta de una sola línea, no deja meter un texto largo ni un botón de cerrar, y los lectores de pantalla no lo leen en voz alta cuando aparece.

Mi recomendación es crear un componente de aviso propio (por ejemplo, `Alert`), con los mismos colores que Badge. Lo marcaría para que los lectores de pantalla lean el aviso cuando la persona termine lo que está haciendo, sin cortarla (en código, esto es `role="status"`). Si quieres, lo preparo en esta rama con su historia de Storybook y su fila en `docs/componentes.md`.
