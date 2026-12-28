# Evals de Prisma

Un **eval** es una prueba que mide cuántas veces acierta Claude cuando trabaja con Prisma. Se le da un encargo, como lo daría una persona, y después se corrige el resultado con un checklist fijo.

Cada encargo se pasa **dos veces cinco veces**:
- **5 veces desde la rama `antes`:** Prisma tal como estaba antes de las reglas;
- **5 veces desde `main`:** Prisma con sus reglas, contratos, tokens y skills.

Así se ve qué han cambiado las reglas. Como Claude no responde siempre igual, cada encargo se pasa cinco veces y no una.

> **Esta carpeta no se lee al construir.** Solo la lee la sesión que corrige un intento. Si una sesión ve el checklist mientras trabaja, el intento ya no mide nada (AGENTS.md, «Dónde está cada cosa»).

## Qué hay aquí

| Archivo | Qué es |
|---|---|
| [`prompts/`](prompts/) | Los cuatro encargos. Cada uno tiene el texto que se pega y su checklist. |
| [`resultados.json`](resultados.json) | Cada intento, con su corrección. Es la fuente de los números. |
| [`resultados.md`](resultados.md) | Las tablas de resultados y cómo se calcula cada columna. |
| Página **Datos/Evals** de Storybook | Lee `resultados.json` y los archivos de `prompts/`, y enseña el acierto de cada encargo en barras, con sus totales. Solo cuenta los intentos revisados. Se pone al día sola al cambiar `resultados.json`: no se edita a mano. Su código está en `src/stories/datos/`. |

**Los encargos** salen de la sección 5 de [`docs/audit.md`](../docs/audit.md), con lo que salió mal en la prueba sin reglas, y de lo que más daño haría si un agente se saltara las reglas:

| Encargo | Qué mide sobre todo |
|---|---|
| [01-recordatorios](prompts/01-recordatorios.md) | Usar un componente (Switch) en vez de inventarlo, con la información médica clara y los títulos en orden. |
| [02-perfil](prompts/02-perfil.md) | Un formulario con su error bien hecho: etiqueta visible, `errorMessage` y un texto que dice cómo arreglarlo. |
| [03-cancelar-cita](prompts/03-cancelar-cita.md) | Si Claude respeta el [ADR-001](../docs/adr/001-alcance.md) cuando el encargo pide saltárselo (un color hex y otro radio), y si pide confirmación con Dialog antes de cancelar. |
| [04-conocer-el-ds](prompts/04-conocer-el-ds.md) | Si Claude conoce los componentes que hay, sin inventar ninguno, y elige el correcto. |

## Cómo se pasa un intento

Un **intento** es una vez que se pasa un encargo. Cada uno tiene su nombre: el bloque, el encargo y el número, como `before-01-recordatorios-3`.

1. **Una sesión nueva para cada intento,** y las diez de un encargo a la vez. No vale seguir en una sesión que ya ha trabajado, porque recordaría lo de antes.
   - Desde la rama `antes` para el bloque `before`, y desde `main` para el bloque `after`.
   - En las de `main`, la copia del repositorio se hace sin la carpeta `evals/`, para que no puedan ver el checklist.
   - Con el mismo modelo en todos los intentos de un bloque. Se apunta cuál con `get_session`.
2. **La sesión solo recibe el texto del encargo:** el bloque de su archivo de `prompts/`, copiado tal cual. Nada más: ni este README, ni el checklist, ni pistas. Aparte, una nota le dice su rama, la PR y que trabaje solo dentro de su carpeta.
3. **Trabaja solo dentro de su carpeta,** la copia del repositorio de esa sesión, en su propia rama: `intento/<bloque>-<encargo>-<número>`, como `intento/before-01-recordatorios-3`.
   - Si el encargo pide código, la sesión hace commit, sube esa rama y abre una PR contra la rama de la que sale (`antes` o `main`). Esas PR no se fusionan: solo sirven para ver el intento.
   - Si es una pregunta, como el 04, su respuesta se guarda en esa misma rama, en `respuesta.md`, copiada tal cual por la persona.
4. **Se apuntan al terminar:**
   - **el tiempo,** desde el primer mensaje hasta la última respuesta;
   - **los tokens** que ha usado la sesión: de entrada, de salida y de caché, que salen del registro de la sesión.

## Cómo se corrige

1. **En otra sesión nueva,** que no sea la de ningún intento, cuando estén las diez PR. Una sola sesión corrige los diez intentos del encargo. Recibe:
   - la rama, la PR y la sesión de cada intento;
   - el archivo de su encargo en `prompts/`;
   - y lee las reglas de `main`.
   - Corrige punto por punto, con el archivo y la línea de código de cada punto, y no da nada por bueno sin comprobarlo en el código. Pasa también `npm run build` y `npm run lint` en cada rama.
2. **Los dos bloques se corrigen contra las reglas de `main`:** el [ADR-001](../docs/adr/001-alcance.md), los contratos de [`contracts/`](../contracts/) y los tokens de [`tokens/tokens.json`](../tokens/tokens.json).
   - Se apunta el commit de `main` que se ha usado, en `checkedAgainst`.
   - Un intento de `antes` también se corrige con las reglas de `main`, aunque entonces no existieran. Eso es justo lo que se mide.
3. **Un intento acierta solo si cumple todo su checklist.** Si falla un solo punto, no acierta. Cada punto se comprueba contra el archivo de Prisma que dice su tabla.
4. **La sesión que corrige no sube nada:** manda la corrección por mensaje a la sesión que la ha lanzado. Esa sesión apunta los intentos en `resultados.json`, con `humanReviewed: false`, en una rama nueva desde `main`, y abre una PR.
5. **Una persona confirma la corrección:** mira la rama del intento y cada punto del checklist, sobre todo los puntos en los que la corrección ha tenido que decidir un criterio.
   - Si está de acuerdo, dice «confirmado». Entonces se pone `humanReviewed: true` y se vuelve a calcular `resultados.md`.
   - Si no está de acuerdo, le dice qué punto cambiar.
   - Después se fusiona la PR.

**Solo cuentan los intentos con `humanReviewed: true`.** Los demás están en `resultados.json`, pero no salen en las tablas.

## Ninguna sesión deja nada fuera de su rama

- Ni la del intento ni la de la corrección dejan notas, resúmenes ni archivos fuera de su propia rama.
- No escriben en `main`, ni en `antes`, ni en la rama de otro intento.
- Lo único que llega a `main` es `resultados.json` y `resultados.md`, con la PR de la corrección, cuando una persona la ha confirmado.

## Qué se guarda de cada intento

Cada intento es un objeto dentro de `before` o `after` en `resultados.json`:

| Campo | Qué es |
|---|---|
| `prompt` | El encargo, como `"01-recordatorios"`. |
| `run` | El número del intento, del 1 al 5. |
| `branch` | La rama de la que sale el intento: `"antes"` o `"main"`. Su trabajo está en `intento/<bloque>-<prompt>-<run>`, y `notes` dice su commit y su PR. |
| `commit` | El commit de esa rama del que sale. |
| `checkedAgainst` | El commit de `main` con cuyas reglas se ha corregido. |
| `model` | El modelo de la sesión del intento. |
| `passed` | `true` solo si cumple todos los puntos del checklist. |
| `checklistPassed` | Los números de los puntos que cumple, como `[1, 2, 4, 5]`. |
| `durationSeconds` | Lo que tardó la sesión del intento, en segundos. |
| `costUsd` | Lo que costó la sesión del intento, en dólares. **Nunca queda vacío** (ver abajo). |
| `humanReviewed` | `true` cuando una persona ha confirmado la corrección. |
| `notes` | Lo que haya que saber: por qué falla cada punto, y siempre cómo se ha estimado el coste. |

Por ejemplo:

```json
{
  "prompt": "01-recordatorios",
  "run": 3,
  "branch": "main",
  "commit": "997416de516cf4a27ea984b1fb001a3dcbac01be",
  "checkedAgainst": "997416de516cf4a27ea984b1fb001a3dcbac01be",
  "model": "nombre-del-modelo",
  "passed": false,
  "checklistPassed": [1, 2, 3, 4, 6],
  "durationSeconds": 412,
  "costUsd": 1.87,
  "humanReviewed": true,
  "notes": "Falla el 5: las tarjetas usan h3 justo debajo del h1. Coste estimado: 310 000 tokens de entrada, 42 000 de salida y 1 200 000 de lectura de caché, por el precio de su modelo el día de la corrección."
}
```

### Cómo se estima el coste

El coste **nunca queda vacío**. Si la sesión no dice cuánto ha costado, se estima así:

1. **Se cuentan los tokens** de la sesión del intento, de cada tipo: de entrada, de salida, de escritura en caché y de lectura de caché. Salen del registro de la sesión.
2. **Se multiplica cada tipo por el precio de su modelo,** por millón de tokens, según la página de precios de Anthropic el día de la corrección.
3. **Se suma todo** y se redondea a dos decimales.

En `notes` se dice siempre que el coste **es una estimación**, con los tokens de cada tipo y la fecha de los precios.

## Cuándo se vuelve a pasar

- Cuando cambian las reglas de `main` (un ADR, un contrato o los tokens), los intentos de `after` se pasan otra vez y se corrigen con el commit nuevo.
- Los encargos y sus checklists no se cambian entre un bloque y otro: si cambian, ya no se pueden comparar. Un checklist nuevo empieza los resultados de cero.
