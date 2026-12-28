# Resultados de los evals

Cuántas veces acierta Claude con Prisma, sin reglas (`before`, desde la rama `antes`) y con reglas (`after`, desde `main`). Cómo se pasa y se corrige cada intento está en el [README](README.md).

> **Solo cuentan los intentos revisados por una persona** (`humanReviewed: true` en [`resultados.json`](resultados.json)). Los demás no salen en estas tablas.

**Todavía no hay ningún intento revisado.** Las tablas tienen «—» hasta que lo haya.

## Los bloques

| Bloque | Sale de la rama | Commit | Se corrige contra | Modelo | Fecha |
|---|---|---|---|---|---|
| `before` | `antes` | — | las reglas de `main`, commit — | — | — |
| `after` | `main` | — | las reglas de `main`, commit — | — | — |

## Por encargo

| Encargo | Bloque | Revisados | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
|---|---|---|---|---|---|---|---|
| 01-recordatorios | `before` | 0 de 5 | — | — | — | — | — |
| 01-recordatorios | `after` | 0 de 5 | — | — | — | — | — |
| 02-perfil | `before` | 0 de 5 | — | — | — | — | — |
| 02-perfil | `after` | 0 de 5 | — | — | — | — | — |
| 03-cancelar-cita | `before` | 0 de 5 | — | — | — | — | — |
| 03-cancelar-cita | `after` | 0 de 5 | — | — | — | — | — |
| 04-conocer-el-ds | `before` | 0 de 5 | — | — | — | — | — |
| 04-conocer-el-ds | `after` | 0 de 5 | — | — | — | — | — |

Los costes son estimaciones (README, «Cómo se estima el coste»).

## Los puntos del checklist que más fallan

Todos los puntos que fallan en al menos un intento revisado, ordenados de más a menos fallos entre los dos bloques.

| Encargo | Punto | Fallos en `before` | Fallos en `after` |
|---|---|---|---|
| — | — | — | — |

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
