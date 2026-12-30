Prisma tiene ahora **11 componentes**. Los he sacado de sus contratos en `contracts/` y de `docs/componentes.md`:

| Componente | Para qué sirve | Estado |
|---|---|---|
| **Badge** | Etiqueta corta que dice el estado de algo («Tomada», «Pendiente»), con un color según lo que significa | stable |
| **Button** | Lanza una acción en la misma pantalla, como guardar, confirmar o borrar | draft |
| **Card** | Caja que agrupa los datos de una sola cosa (un medicamento, una cita), con cabecera y pie opcionales | draft |
| **Conversation** | Conversación por mensajes, como la del asistente: burbujas, el aviso de que la otra parte está escribiendo y la barra para escribir | stable |
| **Dialog** | Ventana por encima de la pantalla que pide una decisión. Mientras está abierta, no se puede usar lo de detrás | draft |
| **EmptyState** | Lo que se ve cuando una lista todavía no tiene nada: icono, título, frase y, si hace falta, botones | stable |
| **Input** | Campo de una línea, con su etiqueta, una ayuda y un mensaje de error | draft |
| **PageHeader** | Cabecera de una pantalla: el título principal, un icono y una frase que explica para qué sirve | beta |
| **Switch** | Interruptor que activa o desactiva una opción al momento, sin botón de guardar | draft |
| **Textarea** | Área para escribir un texto largo, como una nota de la consulta | stable |
| **Toast** | Aviso corto que sale por encima de la pantalla para contar lo que acaba de pasar, y se cierra solo o con su botón | draft |

«Draft» quiere decir que el componente funciona, pero todavía no ha pasado todas las comprobaciones del design system. En los seis que están en draft, lo único que falta son las pruebas de los evals, que aún no se han revisado.

## Para avisar sin interrumpir: **Toast**

Usaría **Toast**, porque está hecho justo para esto:

- **No interrumpe.** Sale encima de la pantalla, pero no se queda con el cursor del teclado, así que la persona sigue con lo que estaba haciendo. En cambio, **Dialog** bloquea la pantalla hasta que se responde. Su contrato dice que no se use para avisar de algo que ya ha pasado.
- **Se cierra solo** a los 5 segundos. La cuenta atrás se para si el ratón o el teclado están sobre el aviso, para que dé tiempo a leerlo.
- **Tiene un color para cada caso** con la prop `variant`: `neutral`, `info`, `success`, `warning` o `error`. El de error no se cierra solo.
- **Se oye con lector de pantalla:** el lector lo lee sin cortar lo que está diciendo, y los de aviso o error los lee enseguida.

```tsx
import { Toast } from '@/components'

<Toast variant="success" onClose={() => setVisible(false)}>
  Cita guardada
</Toast>
```

**Cuándo no usar Toast,** según su contrato:
- Si hay que **pedir una decisión**, usa **Dialog**.
- Si es **información médica importante** que la persona no debe perderse, va en la propia pantalla: el Toast desaparece.
- Si es el **estado de algo que sigue en pantalla** («Tomada»), usa **Badge**.
- Si es el **error de un campo**, usa el mensaje de error de **Input** o **Textarea** (prop `errorMessage`).

Sobre el texto, el contrato pide decir qué ha pasado en pocas palabras y con un tono tranquilo: «Cita guardada», no «¡Éxito!». Si algo falla, el texto dice qué hacer: «No se pudo guardar. Inténtalo de nuevo».
