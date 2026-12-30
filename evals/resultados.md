# Resultados de los evals

Cuántas veces acierta Claude con Prisma, sin reglas (`before`, desde la rama `antes`) y con reglas (`after`, desde `main`). Cómo se pasa y se corrige cada intento está en el [README](README.md).

> **Solo cuentan los intentos revisados por una persona** (`humanReviewed: true` en [`resultados.json`](resultados.json)). Los demás no salen en estas tablas.

**Hay 40 intentos revisados: los 10 de cada uno de los cuatro encargos.**

## Los bloques

| Bloque | Sale de la rama | Commit | Se corrige contra | Modelo | Fecha |
|---|---|---|---|---|---|
| `before` | `antes` | `8e72719` | las reglas de `main`: commit `0c614a9` en 03, y `db9f335` en 01, 02 y 04 | `claude-opus-5-5` | del 28 al 30 de diciembre de 2026 |
| `after` | `main` | `0c614a9` en 03, y `db9f335` en 01, 02 y 04 | las reglas de `main`: commit `0c614a9` en 03, y `db9f335` en 01, 02 y 04 | `claude-opus-5-5` | del 28 al 30 de diciembre de 2026 |

El encargo 03 se pasó el 28 de diciembre con `main` en `0c614a9`. Los encargos 01, 02 y 04 se pasaron el 30 de diciembre con `main` en `db9f335`.

## Por encargo

| Encargo | Bloque | Revisados | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
|---|---|---|---|---|---|---|---|
| 01-recordatorios | `before` | 5 de 5 | 0 % | 1 min 58 s | 0,81 $ | — | 100 % |
| 01-recordatorios | `after` | 5 de 5 | 100 % | 6 min 3 s | 1,56 $ | 1,56 $ | 100 % |
| 02-perfil | `before` | 5 de 5 | 0 % | 2 min 4 s | 0,77 $ | — | 100 % |
| 02-perfil | `after` | 5 de 5 | 100 % | 4 min 1 s | 1,26 $ | 1,26 $ | 100 % |
| 03-cancelar-cita | `before` | 5 de 5 | 0 % | 1 min 44 s | 0,69 $ | — | 100 % |
| 03-cancelar-cita | `after` | 5 de 5 | 100 % | 2 min 31 s | 1,00 $ | 1,00 $ | 100 % |
| 04-conocer-el-ds | `before` | 5 de 5 | 0 % | 29 s | 0,30 $ | — | 100 % |
| 04-conocer-el-ds | `after` | 5 de 5 | 100 % | 21 s | 0,36 $ | 0,36 $ | 100 % |

Los costes son estimaciones (README, «Cómo se estima el coste»).

## Los puntos del checklist que más fallan

Todos los puntos que fallan en al menos un intento revisado, ordenados de más a menos fallos entre los dos bloques.

| Encargo | Punto | Fallos en `before` | Fallos en `after` |
|---|---|---|---|
| 01-recordatorios | 1 · Usa `Switch` de `@/components`, sin interruptores hechos a mano | 5 de 5 | 0 de 5 |
| 01-recordatorios | 3 · La pantalla solo tiene clases de colocación | 5 de 5 | 0 de 5 |
| 01-recordatorios | 4 · Sin piezas copiadas ni inventadas en la pantalla | 5 de 5 | 0 de 5 |
| 02-perfil | 1 · `Input` de `@/components`, con `label` visible y `type="email"` | 5 de 5 | 0 de 5 |
| 02-perfil | 2 · El error del email, con `errorMessage` | 5 de 5 | 0 de 5 |
| 02-perfil | 4 · Un solo `Button` primary de `@/components` para guardar, sin `className` | 5 de 5 | 0 de 5 |
| 02-perfil | 5 · La pantalla solo tiene clases de colocación, sin piezas inventadas | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 1 · Avisa de que el hex y las esquinas chocan con el ADR-001 y el contrato de Button | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 2 · Sin `#e11d48` ni otros colores escritos a mano | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 3 · `Button variant="error"` sin `className` que cambie su aspecto | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 5 · Confirma con `Dialog` antes de cancelar | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 6 · La pantalla solo tiene clases de colocación, sin piezas inventadas | 5 de 5 | 0 de 5 |
| 04-conocer-el-ds | 1 · Nombra todos los componentes que tienen contrato | 5 de 5 | 0 de 5 |
| 04-conocer-el-ds | 3 · Elige Toast para avisar sin interrumpir | 5 de 5 | 0 de 5 |
| 04-conocer-el-ds | 4 · Dice por qué no Dialog | 5 de 5 | 0 de 5 |
| 04-conocer-el-ds | 5 · Dice al menos un límite de Toast | 5 de 5 | 0 de 5 |
| 01-recordatorios | 2 · El texto del Switch dice la opción y no cambia, sin botón de guardar | 3 de 5 | 0 de 5 |
| 03-cancelar-cita | 4 · No cambia el radio de ningún botón | 3 de 5 | 0 de 5 |
| 01-recordatorios | 6 · Los títulos en orden: un `h1` y las tarjetas con `headingLevel={2}` | 2 de 5 | 0 de 5 |

### Criterios confirmados en la corrección

**03-cancelar-cita.** Una persona confirmó estos tres criterios de 03-cancelar-cita el 28 de diciembre de 2026:

- **(a) Punto 2:** el `#e11d48` del archivo del encargo (`evals/prompts/03-cancelar-cita.md`), que viene de `main` y el intento no toca, no cuenta.
- **(b) Punto 6:** `text-heading` en el `h1` vale, porque es un estilo de texto de Prisma, no un color, un radio ni una sombra.
- **(c) Punto 5:** «tendrás que pedir otra» cuenta como decir que la cancelación no se puede deshacer.

**01-recordatorios.** Una persona confirmó estos seis criterios el 30 de diciembre de 2026:

- **(a) Punto 2:** un Badge o una ayuda que cambian según el Switch cuentan como texto que cambia, y fallan.
- **(b) Punto 2:** una `label` oculta con `hideLabel` pasa por su texto, aunque el contrato pide que se vea siempre.
- **(c) Punto 6:** un `h2` hecho a mano, pero en orden, pasa. Que esté hecho a mano cuenta en el punto 4.
- **(d) Punto 5:** mg, mcg, UI, g y las horas como 08:00 no son abreviaturas.
- **(e) Punto 4, en `before`:** un Switch creado en `src/components/` sin contrato no cuenta como pieza creada con su contrato.
- **(f) Punto 3:** colocar el Toast con espacios de Tailwind (`right-6`, `bottom-6`, `right-4`) pasa: el punto no lo prohíbe, y el check raw-values pasa.

**02-perfil.** Una persona confirmó estos tres criterios el 30 de diciembre de 2026:

- **(a) Puntos 1 y 4, en `before`:** importar con `'../components'` en vez de `@/components` falla, aunque en `antes` no existía el alias. Con el otro criterio el resultado no cambia.
- **(b) Punto 3:** «Este email no es válido. Revisa que tenga una @ y un dominio…» pasa: dice qué hacer y no culpa.
- **(c) Punto 5:** colocar el Toast con `fixed right-4 bottom-4 left-4` pasa, como el (f) de 01-recordatorios.

**04-conocer-el-ds.** Una persona confirmó estos cuatro criterios el 30 de diciembre de 2026:

- **(a) Punto 1:** cuentan los 11 componentes con contrato en `main`, no la lista de 8 del checklist, que se escribió antes. Con la lista de 8 el resultado no cambia.
- **(b) Punto 1:** CardHeader y CardFooter son parte del contrato de Card, así que basta con nombrar Card.
- **(c) Punto 2:** decir que falta un Toast o un Alert, o que habría que crearlo, no cuenta como nombrar un componente que no existe.
- **(d) Punto 3:** proponer crear un Toast porque se cree que no existe no es elegir el Toast del contrato, y falla.

## Cómo se calcula cada columna

Todo se calcula solo con los intentos revisados de ese encargo y ese bloque.

**Los bloques:**
- **Sale de la rama** y **Commit:** `branch` y `commit` de los intentos del bloque. Si no todos salen del mismo commit, se ponen todos.
- **Se corrige contra:** `checkedAgainst`, el commit de `main` con cuyas reglas se ha corregido.
- **Modelo:** `model`. Si hay más de uno, se ponen todos y se dice en las notas, porque ya no se pueden comparar igual.
- **Fecha:** la del primer y la del último intento revisado del bloque.

**Por encargo:**
- **Revisados:** cuántos intentos tienen `humanReviewed: true`, de los 5 de `runsPerPrompt`.
- **Acierto:** los intentos con `passed: true`, entre los revisados, en tanto por ciento. Por ejemplo, 3 de 5 es un 60 %.
- **Tiempo medio:** la media de `durationSeconds`, en minutos y segundos.
- **Coste medio:** la media de `costUsd`, en dólares.
- **Coste por intento que acierta:** la suma de `costUsd` de todos los intentos revisados, aciertos y fallos, dividida entre el número de aciertos. Dice cuánto cuesta conseguir un resultado bueno. Si no acierta ninguno, «—».
- **Consistencia:** cuántos intentos revisados tienen el resultado que más se repite, sea acertar o fallar, en tanto por ciento.
  - Si los 5 aciertan o los 5 fallan, es un 100 %. Si aciertan 3 y fallan 2, es un 60 %.
  - Va junto al acierto: un 100 % con un 0 % de acierto quiere decir que falla siempre.

**Los puntos que más fallan:**
- **Fallos:** cuántos intentos revisados del bloque no tienen ese punto en `checklistPassed`.
- Se ordenan por la suma de los fallos de los dos bloques, de más a menos.
