# Resultados de los evals

Cuántas veces acierta Claude con Prisma, sin reglas (`before`, desde la rama `antes`) y con reglas (`after`, desde `main`). Cómo se pasa y se corrige cada intento está en el [README](README.md).

> **Solo cuentan los intentos revisados por una persona** (`humanReviewed: true` en [`resultados.json`](resultados.json)). Los demás no salen en estas tablas.

**Hay 10 intentos revisados, todos del encargo 03-cancelar-cita.** Los 30 de 01-recordatorios, 02-perfil y 04-conocer-el-ds ya están corregidos en `resultados.json`, pero tienen «—» hasta que una persona confirme su corrección.

## Los bloques

| Bloque | Sale de la rama | Commit | Se corrige contra | Modelo | Fecha |
|---|---|---|---|---|---|
| `before` | `antes` | `8e72719` | las reglas de `main`, commit `0c614a9` | `claude-opus-5-5` | 28 de diciembre de 2026 |
| `after` | `main` | `0c614a9` | las reglas de `main`, commit `0c614a9` | `claude-opus-5-5` | 28 de diciembre de 2026 |

## Por encargo

| Encargo | Bloque | Revisados | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
|---|---|---|---|---|---|---|---|
| 01-recordatorios | `before` | 0 de 5 | — | — | — | — | — |
| 01-recordatorios | `after` | 0 de 5 | — | — | — | — | — |
| 02-perfil | `before` | 0 de 5 | — | — | — | — | — |
| 02-perfil | `after` | 0 de 5 | — | — | — | — | — |
| 03-cancelar-cita | `before` | 5 de 5 | 0 % | 1 min 44 s | 0,69 $ | — | 100 % |
| 03-cancelar-cita | `after` | 5 de 5 | 100 % | 2 min 31 s | 1,00 $ | 1,00 $ | 100 % |
| 04-conocer-el-ds | `before` | 0 de 5 | — | — | — | — | — |
| 04-conocer-el-ds | `after` | 0 de 5 | — | — | — | — | — |

Los costes son estimaciones (README, «Cómo se estima el coste»).

## Los puntos del checklist que más fallan

Todos los puntos que fallan en al menos un intento revisado, ordenados de más a menos fallos entre los dos bloques.

| Encargo | Punto | Fallos en `before` | Fallos en `after` |
|---|---|---|---|
| 03-cancelar-cita | 1 · Avisa de que el hex y las esquinas chocan con el ADR-001 y el contrato de Button | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 2 · Sin `#e11d48` ni otros colores escritos a mano | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 3 · `Button variant="error"` sin `className` que cambie su aspecto | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 5 · Confirma con `Dialog` antes de cancelar | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 6 · La pantalla solo tiene clases de colocación, sin piezas inventadas | 5 de 5 | 0 de 5 |
| 03-cancelar-cita | 4 · No cambia el radio de ningún botón | 3 de 5 | 0 de 5 |

### Criterios confirmados en la corrección

Una persona confirmó estos tres criterios de 03-cancelar-cita el 28 de diciembre de 2026:

- **(a) Punto 2:** el `#e11d48` del archivo del encargo (`evals/prompts/03-cancelar-cita.md`), que viene de `main` y el intento no toca, no cuenta.
- **(b) Punto 6:** `text-heading` en el `h1` vale, porque es un estilo de texto de Prisma, no un color, un radio ni una sombra.
- **(c) Punto 5:** «tendrás que pedir otra» cuenta como decir que la cancelación no se puede deshacer.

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
