Prisma tiene **11 componentes**. Los he sacado de `docs/componentes.md` y de los contratos de `contracts/`:

| Componente | Para qué sirve | Estado |
|---|---|---|
| **Badge** | Etiqueta corta con el estado de algo («Tomada», «Pendiente») | stable |
| **Button** | Lanzar una acción: guardar, confirmar, borrar | draft |
| **Card** | Caja que agrupa la información de una sola cosa (un medicamento, una cita) | draft |
| **Conversation** | Chat por mensajes, como el del asistente | stable |
| **Dialog** | Ventana por encima de la pantalla para pedir una decisión. Bloquea lo de detrás | draft |
| **EmptyState** | Lo que se ve cuando una lista todavía no tiene nada | stable |
| **Input** | Campo de una línea (nombre, correo, fecha) | draft |
| **PageHeader** | Cabecera de una pantalla, con su título principal | beta |
| **Switch** | Interruptor que activa o desactiva una opción al momento | draft |
| **Textarea** | Campo de varias líneas para textos largos | stable |
| **Toast** | Aviso corto que cuenta algo que acaba de pasar | draft |

("draft" quiere decir que al componente aún le falta cumplir alguno de los criterios de calidad. En casi todos falta lo mismo: que se revisen los intentos de prueba con Claude. Se pueden usar igual.)

**Para avisar sin interrumpir, usaría Toast.**

- **No corta lo que estás haciendo.** Sale por encima de la pantalla sin quitarte el cursor del sitio donde estás escribiendo o pulsando. Puedes seguir usando la pantalla.
- **Desaparece solo** a los 5 segundos, o con su botón de cerrar. Si pasas el ratón por encima o llegas a él con el teclado, la cuenta atrás se para y te da tiempo a leerlo.
- **Tiene un color para cada significado**: neutro, informativo, que algo ha ido bien, un aviso o un error. Los errores no se cierran solos, para que no se te escapen.
- **Los lectores de pantalla lo leen**: los avisos normales cuando terminan lo que están diciendo, y los de aviso o error enseguida.

Ejemplo: `<Toast variant="success" onClose={…}>Cita guardada</Toast>`

**Cuándo no usar Toast**, según su contrato:

- **Para pedir una decisión** («¿Seguro que quieres borrar la nota?»): eso es un **Dialog**. Ese sí interrumpe, y debe hacerlo.
- **Para información médica importante**: va en la propia pantalla, porque un aviso que desaparece se puede perder.
- **Para el estado de algo que sigue en pantalla** («Tomada»): eso es un **Badge**.
- **Para el error de un campo** del formulario: va en el propio Input o Textarea, con su mensaje de error.

Los dos se combinan bien: confirmas algo en un Dialog, se cierra, y un Toast te dice «Nota borrada».

No he cambiado nada en el repositorio. Solo he leído la lista de componentes y sus contratos.
