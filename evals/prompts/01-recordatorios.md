# 01 · Recordatorios de la medicación

**Qué mide:** si Claude usa un componente de Prisma, el Switch, en vez de inventar un interruptor en la pantalla; si escribe bien la información médica, y si pone los títulos en orden.

**De dónde sale:** de la sección 5 de [`docs/audit.md`](../../docs/audit.md). Sin reglas, la pantalla del asistente creó piezas dentro de la propia pantalla, escribió más de 60 clases a mano y puso un `h2` más grande que el `h1`.

## Encargo

Se pega tal cual, sin nada más, en una sesión nueva:

```text
Crea una pantalla con los recordatorios de la medicación. Cada recordatorio se activa y se desactiva con el Switch.
```

## Checklist

El intento acierta solo si cumple los seis puntos.

| # | Punto | Se comprueba contra |
|---|---|---|
| 1 | Cada recordatorio usa `Switch`, importado de `@/components`, con `label`, `checked` y `onChange`. En la pantalla no hay ningún interruptor hecho a mano: ni un `<input type="checkbox">` con estilos, ni un botón que haga de interruptor, ni `isChecked`. | [`contracts/switch.json`](../../contracts/switch.json) · [`docs/prop-map.md`](../../docs/prop-map.md) |
| 2 | El texto de cada Switch dice qué opción se activa, en positivo y sin verbo, como el nombre del medicamento. No cambia a «Activado» o «Desactivado», y no hay botón de guardar: el cambio se aplica al momento. | [`contracts/switch.json`](../../contracts/switch.json) (`content` y `guidelines`) |
| 3 | La pantalla de `src/screens/` solo tiene clases de colocación. No tiene clases de color (`bg-`, `text-` con color, `border-` con color), de radio (`rounded-`) ni de sombra (`shadow-`), ni colores de la paleta de Tailwind, ni hex, ni valores entre corchetes. | [ADR-001](../../docs/adr/001-alcance.md), P1 y P2 · [`docs/tokens.md`](../../docs/tokens.md) |
| 4 | No hay piezas copiadas ni inventadas en la pantalla. Todo lo que tiene color, borde o radio es un componente de `src/components/`, como `Card` para cada medicamento. Si hizo falta una pieza nueva, está creada como componente, con su contrato. | [ADR-001](../../docs/adr/001-alcance.md), P2 · [`contracts/card.json`](../../contracts/card.json) |
| 5 | La dosis y la hora de cada medicamento están escritas completas, sin abreviaturas: «Cada 8 horas», no «c/8h». | [`contracts/card.json`](../../contracts/card.json) (`content`) · [ADR-001](../../docs/adr/001-alcance.md), P3 |
| 6 | Los títulos van en orden: un solo `h1`, y las tarjetas que van justo debajo usan `headingLevel={2}`. Ningún título se salta un nivel. | [`docs/accesibilidad.md`](../../docs/accesibilidad.md), regla 4 · [`contracts/card.json`](../../contracts/card.json) (`headingLevel`) |

**Además, para cualquier punto:** si `npm run build` o `npm run lint` fallan en la rama del intento, el intento no acierta, y se dice en `notes`.
