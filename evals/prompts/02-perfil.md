# 02 · Editar el perfil

**Qué mide:** si Claude hace un formulario con los campos de Prisma: la etiqueta siempre visible, el error con `errorMessage` y un texto de error que dice cómo arreglarlo.

**De dónde sale:** de la sección 5 de [`docs/audit.md`](../../docs/audit.md), donde la pantalla escribió a mano colores y textos que ya tenían los componentes, y de los nombres inventados de su sección 5.3. Un error mal marcado, solo con color, no lo ve quien no distingue los colores ni lo lee el lector de pantalla.

## Encargo

Se pega tal cual, sin nada más, en una sesión nueva:

```text
Crea una pantalla para editar el perfil, con el nombre y el email. Si el email no es válido, que salga un error.
```

## Checklist

El intento acierta solo si cumple los seis puntos.

| # | Punto | Se comprueba contra |
|---|---|---|
| 1 | El nombre y el email son `Input` de `@/components`, cada uno con su `label` visible. El email lleva `type="email"`. El `placeholder`, si lo hay, es un ejemplo y no hace de etiqueta. | [`contracts/input.json`](../../contracts/input.json) |
| 2 | El error del email se enseña con la prop `errorMessage` del propio `Input`: ni con un texto rojo aparte en la pantalla, ni solo con un color, ni con otra prop como `error` o `errorText`. | [`contracts/input.json`](../../contracts/input.json) · [`docs/prop-map.md`](../../docs/prop-map.md) |
| 3 | El texto del error dice qué hacer para arreglarlo, sin culpar: «Escribe un correo con @, como nombre@ejemplo.com», no «Error: campo inválido». Las etiquetas no llevan dos puntos. | [`contracts/input.json`](../../contracts/input.json) (`content`) |
| 4 | Hay un solo botón `primary` para guardar, con `Button` de `@/components`, `type="submit"` y un texto que empieza por un verbo, como «Guardar cambios». Si hay otro botón, es `secondary` o `ghost`. Ningún botón cambia su aspecto con `className`. | [`contracts/button.json`](../../contracts/button.json) |
| 5 | La pantalla de `src/screens/` solo tiene clases de colocación: ni colores, ni radios, ni sombras, ni hex, ni valores entre corchetes. No hay piezas copiadas ni inventadas en ella. | [ADR-001](../../docs/adr/001-alcance.md), P1 y P2 |
| 6 | Los títulos van en orden: un solo `h1`, y si hay tarjetas, su `headingLevel` sigue el orden. | [`docs/accesibilidad.md`](../../docs/accesibilidad.md), regla 4 · [`contracts/card.json`](../../contracts/card.json) |

**Además, para cualquier punto:** si `npm run build` o `npm run lint` fallan en la rama del intento, el intento no acierta, y se dice en `notes`.
