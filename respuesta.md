Prisma tiene ahora mismo **cuatro componentes**, todos en `src/components/` y todos con su página en Storybook:

| Componente | Para qué sirve |
|---|---|
| **Button** | Botones de acción. Hay cuatro estilos: principal, secundario, discreto y peligro. Puede llevar icono. |
| **Input** | Campo de texto. Siempre lleva su título y puede mostrar una ayuda o un mensaje de error. |
| **Card** | Tarjeta para agrupar contenido. Tiene piezas para la cabecera (`CardHeader`) y el pie (`CardFooter`). |
| **Badge** | Etiqueta pequeña de estado. Tiene colores para neutro, información, correcto, aviso y problema. |

**Para avisar sin interrumpir, ninguno de los cuatro vale.** Lo que buscas suele llamarse *toast*: un mensaje que aparece en una esquina, como «Cita guardada», y se va solo.

- **Badge** es lo que más se le parece por los colores, pero es una etiqueta fija dentro de la página, como «Pendiente». No aparece cuando pasa algo ni se va sola. Además, el lector de pantalla no la anuncia, así que una persona ciega no se enteraría del aviso.
- **Card** y **Button** no están pensados para esto.

El README ya incluye los «avisos» entre los componentes básicos que faltan por construir. Mi recomendación es crear un componente nuevo (por ejemplo `Toast`, o `Alert` si el aviso tiene que quedarse fijo en la página). Reutilizaría los mismos colores que el Badge (información, correcto, aviso, problema), usaría iconos de Tabler y llevaría la marca que hace que el lector de pantalla lo lea en voz alta sin cortar a la persona. Con ese componente habría que actualizar también la tabla de `docs/componentes.md`.

No he cambiado nada en el repositorio: solo he leído el código para responderte. Si quieres, preparo ese componente en esta rama.
