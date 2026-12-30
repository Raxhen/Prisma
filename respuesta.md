Prisma tiene **11 componentes**:

| Componente | Para qué sirve | Estado |
|---|---|---|
| **Badge** | Etiqueta corta con el estado de algo («Tomada», «Pendiente») | stable |
| **Button** | Lanzar una acción en la misma pantalla | draft |
| **Card** | Agrupar la información de una sola cosa (un medicamento, una cita), con cabecera y pie opcionales | draft |
| **Conversation** | Chat por mensajes: burbujas, «está escribiendo» y barra para escribir | stable |
| **Dialog** | Ventana que pide una decisión y bloquea lo de detrás | draft |
| **EmptyState** | Lo que se ve cuando una lista o un contenido todavía están vacíos | stable |
| **Input** | Campo de una línea, con etiqueta, ayuda y error | draft |
| **PageHeader** | Cabecera de la pantalla, con el título principal | beta |
| **Switch** | Interruptor que activa o desactiva una opción al momento | draft |
| **Textarea** | Campo de varias líneas para textos largos | stable |
| **Toast** | Aviso corto sobre lo que acaba de pasar | draft |

«Draft» quiere decir que el componente funciona pero aún no cumple todos los criterios del ADR-004. A Button, Card, Dialog, Input, Switch y Toast solo les faltan sus pruebas con Claude (evals) sin revisar.

**Para avisar sin interrumpir, usaría Toast.** Es el aviso pequeño que aparece encima de la pantalla y deja seguir usando todo lo demás:

- **No se lleva el foco.** El cursor y el teclado se quedan donde estaban. El lector de pantalla lo lee cuando termina lo que está diciendo, con `role="status"`, en las variantes `neutral`, `info` y `success`.
- **Se cierra solo** a los 5 segundos, o con su botón si le pones `onClose`. La cuenta atrás se para mientras el ratón o el foco están encima.
- **Su `variant` se elige por lo que significa:** `success` si algo salió bien, `error` si falló y `neutral` o `info` para lo demás. Los errores no se cierran solos, y `warning` y `error` se leen enseguida, así que interrumpen algo más.

```tsx
import { Toast } from '@/components'

<Toast variant="success" onClose={() => setVisible(false)}>
  Cita guardada
</Toast>
```

**Cuándo no usar Toast**, según su contrato:
- Si la persona tiene que decidir o confirmar algo, usa **Dialog**, que sí interrumpe a propósito.
- Si es información médica importante que no debe perderse, va en la propia pantalla, porque el Toast desaparece.
- Si es un estado que sigue en pantalla, como «Tomada», usa **Badge**.
- Si es el error de un campo, usa `errorMessage` en **Input** o **Textarea**.

El texto dice lo que ha pasado, con tono tranquilo y sin exclamaciones: «Cita guardada», no «¡Éxito!».
