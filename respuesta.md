Prisma tiene **11 componentes** (la lista sale de `docs/componentes.md` y de los contratos en `contracts/`):

| Componente | Para qué sirve | Estado |
|---|---|---|
| **Badge** | Etiqueta corta con el estado de algo («Tomada», «Pendiente») | stable |
| **Button** | Lanzar una acción: guardar, confirmar, borrar | draft |
| **Card** | Caja que agrupa la información de una sola cosa (un medicamento, una cita) | draft |
| **Conversation** | Chat por mensajes, como el del asistente | stable |
| **Dialog** | Ventana encima de la pantalla para pedir una decisión. Bloquea lo de detrás mientras está abierta | draft |
| **EmptyState** | Lo que se ve cuando una lista aún no tiene nada | stable |
| **Input** | Campo de una línea (nombre, correo, fecha) | draft |
| **PageHeader** | Cabecera de una pantalla, con su título principal | beta |
| **Switch** | Interruptor que activa o desactiva una opción al momento | draft |
| **Textarea** | Campo de texto largo (una nota de la consulta) | stable |
| **Toast** | Aviso corto que aparece encima y se cierra solo o con su botón | draft |

### Para avisar sin interrumpir: **Toast**

Es el que corresponde. Según su contrato (`contracts/toast.json`) sirve para contar lo que acaba de pasar, como «Cita guardada» o «No se pudo guardar». Encaja con lo que pides por estas razones:

- **No le quita el foco a la persona.** El foco es el punto de la pantalla donde actúa el teclado. Quien está escribiendo puede seguir sin tocar nada.
- **No bloquea la pantalla**, al revés que Dialog.
- **Se cierra solo** a los 5 segundos. Esa cuenta atrás se para si el ratón o el foco están encima, para que dé tiempo a leerlo.
- **Los lectores de pantalla lo leen sin cortar** lo que estaban diciendo en las variantes `neutral`, `info` y `success`. En `warning` y `error` lo leen enseguida.

Ejemplo de uso:

```tsx
import { Toast } from '@/components'

<Toast variant="success" onClose={() => setVisible(false)}>
  Cita guardada
</Toast>
```

### Cuándo no usar Toast (según su contrato)

- **Si hay que tomar una decisión** («¿Seguro que quieres borrar la nota?»): usa **Dialog**.
- **Si es información médica importante** que la persona no debe perderse: ponla en la propia pantalla, porque el Toast desaparece.
- **Si es el estado de algo que sigue en pantalla** («Tomada»): usa **Badge**.
- **Si es el error de un campo de un formulario**: usa `errorMessage` en Input o Textarea.

Su contrato también pide un texto tranquilo, sin exclamaciones, que diga qué ha pasado. Si algo falla, el texto dice qué hacer: «No se pudo guardar. Inténtalo de nuevo».

Toast funciona, pero está en estado **draft** (borrador). No le falla nada técnico; solo falta que se revisen las pruebas del encargo que lo usa (eval 04). Se puede usar igualmente, sabiendo que todavía no ha llegado a stable.
