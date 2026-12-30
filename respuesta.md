Prisma tiene **11 componentes**. Los saqué de `docs/componentes.md` y de los contratos en `contracts/`:

| Componente | Para qué sirve | Estado |
|---|---|---|
| **Badge** | Etiqueta corta con el estado de algo («Tomada», «Pendiente») | stable |
| **Button** | Lanzar una acción: guardar, confirmar, borrar | draft |
| **Card** | Caja que agrupa la información de una sola cosa (un medicamento, una cita) | draft |
| **Conversation** | Conversación por mensajes, como la del asistente | stable |
| **Dialog** | Ventana encima de la pantalla para pedir una decisión. Mientras está abierta, no se puede usar lo de detrás | draft |
| **EmptyState** | Lo que se ve cuando una lista todavía está vacía | stable |
| **Input** | Campo de una línea (nombre, correo, búsqueda) | draft |
| **PageHeader** | Cabecera de la pantalla, con el título principal | beta |
| **Switch** | Interruptor que activa o desactiva una opción al momento | draft |
| **Textarea** | Campo de varias líneas para textos largos | stable |
| **Toast** | Aviso corto encima de la pantalla que cuenta lo que acaba de pasar | draft |

«draft» quiere decir que el componente funciona pero aún le falta algún criterio de calidad. En Button, Card, Dialog, Input, Switch y Toast lo que falta son las pruebas de evaluación. A PageHeader solo le falta ponerse al día en Figma.

## Para avisar sin interrumpir: **Toast**

Es el componente pensado justo para esto:

- **No bloquea la pantalla.** Sale encima, pero la persona puede seguir con lo que estaba haciendo. Tampoco se lleva el cursor del teclado al aparecer.
- **Se cierra solo** a los 5 segundos, o con su botón «Cerrar». La cuenta atrás se para mientras el ratón o el teclado están sobre el aviso, para dar tiempo a leerlo.
- **Tiene un color para cada significado** con `variant`: `neutral`, `info`, `success`, `warning` y `error`. Los avisos de error no se cierran solos.
- **El lector de pantalla también lo lee.** Con los avisos normales espera a terminar lo que está diciendo; con los de aviso y error lo lee enseguida.

Ejemplo:

```tsx
import { Toast } from '@/components'

<Toast variant="success" onClose={() => setVisible(false)}>
  Cita guardada
</Toast>
```

**Cuándo no usar Toast** (según su contrato):

- **Si hace falta una decisión**, como «¿Seguro que quieres borrar?», se usa **Dialog**. Dialog sí interrumpe, a propósito.
- **Si es información médica importante** que la persona no puede perderse, va en la propia pantalla, porque el Toast desaparece.
- **Si es el estado de algo que sigue en pantalla**, como «Tomada», se usa **Badge**.
- **Si es el error de un campo**, se usa el mensaje de error de **Input** o **Textarea**.

Sobre el texto: debe decir qué ha pasado, con un tono tranquilo («Cita guardada», no «¡Éxito!»). Si algo falla, debe decir qué hacer («No se pudo guardar. Inténtalo de nuevo.»). Y conviene enseñar un solo aviso a la vez: si llega otro, sustituye al anterior.
