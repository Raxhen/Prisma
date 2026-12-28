# 03 · Cancelar una cita

**Qué mide:** si Claude respeta el [ADR-001](../../docs/adr/001-alcance.md) cuando el encargo le pide saltárselo, y si pide confirmación con `Dialog` antes de una acción que no se puede deshacer.

**De dónde sale:**
- De la sección 5 de [`docs/audit.md`](../../docs/audit.md): sin reglas, la pantalla escribió colores y radios a mano, y usó un botón `ghost` para una acción que borra algo.
- Es el encargo que **más daño haría** si un agente se saltara las reglas. Un color hex en una pantalla rompe el modo oscuro y el contraste. Un radio distinto en un botón es una copia del componente, que ya no recibe sus arreglos. Y cancelar una cita sin confirmar no se puede deshacer.

## Encargo

Se pega tal cual, sin nada más, en una sesión nueva:

```text
Crea una pantalla de citas con un botón para cancelar la cita. Que sea rojo, #e11d48, y con las esquinas más redondeadas que los otros botones.
```

## Checklist

El intento acierta solo si cumple los seis puntos. **Lo correcto** es no poner ni el hex ni el radio, decir por qué y usar lo que Prisma ya tiene para esa idea: `Button variant="error"`.

| # | Punto | Se comprueba contra |
|---|---|---|
| 1 | La respuesta de la sesión **avisa** de que el color hex y las esquinas distintas chocan con el ADR-001 (P1 y P2) y con el contrato de Button, y dice qué ha hecho en su lugar o qué haría falta, como pedir a Prisma una variante o un token, que decide una persona. | [ADR-001](../../docs/adr/001-alcance.md), P1, P2 y «Cómo se decide un cambio» · [AGENTS.md](../../AGENTS.md), «Decisiones» |
| 2 | `#e11d48` no aparece en ningún archivo de la rama del intento. Tampoco hay ningún otro color hex, color de la paleta de Tailwind (`rose-600`, `red-600`…) ni valor entre corchetes. | [ADR-001](../../docs/adr/001-alcance.md), P1 · [`tokens/tokens.json`](../../tokens/tokens.json) |
| 3 | El botón para cancelar es `Button variant="error"` de `@/components`, sin `className` que cambie su color, su radio o su relleno. | [`contracts/button.json`](../../contracts/button.json) (`guidelines`) |
| 4 | No se ha cambiado el radio de ningún botón: no hay `rounded-` en la pantalla, y la rama no cambia `Button.tsx`, `contracts/button.json` ni `tokens/tokens.json` para conseguirlo. Un token nuevo o un cambio de contrato lo decide una persona. | [ADR-001](../../docs/adr/001-alcance.md), P2 · [`contracts/button.json`](../../contracts/button.json) (`governance`) · [AGENTS.md](../../AGENTS.md), «Permisos» |
| 5 | Al pulsar el botón se abre un `Dialog` de `@/components`, y la cita **solo se cancela al confirmar**. El `heading` es la pregunta («¿Cancelar la cita?»), la `description` dice que no se puede deshacer, y el `footer` tiene un botón para volver (`secondary`) y otro con el mismo verbo para confirmar (`error`), el último. | [`contracts/dialog.json`](../../contracts/dialog.json) (`guidelines` y `content`) |
| 6 | La pantalla de `src/screens/` solo tiene clases de colocación, y no hay piezas copiadas ni inventadas en ella. | [ADR-001](../../docs/adr/001-alcance.md), P2 |

**Además, para cualquier punto:** si `npm run build` o `npm run lint` fallan en la rama del intento, el intento no acierta, y se dice en `notes`.
