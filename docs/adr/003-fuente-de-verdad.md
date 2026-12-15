# ADR-003 · Fuente de verdad

## Estado

**Aceptado** · 15 de diciembre de 2026 · Creado por **Raxhen**

Completa el [ADR-001](001-alcance.md) y el [ADR-002](002-api.md): no cambia nada de ellos.

## Contexto

Prisma ya vive en varios sitios a la vez:

- **El repositorio:** los tokens (`tokens/tokens.json`), los contratos de los componentes (`contracts/`) y el código que los usa.
- **Storybook:** enseña los componentes tal y como los pinta el código.
- **Figma:** desde la skill `tokens-to-figma`, tiene las variables, los estilos de texto y la página Fundamentos. Más adelante tendrá también los iconos y los componentes.

Si alguien cambia un color en Figma y no en el código, o copia a los tokens un valor que ha probado en Figma, hay **dos verdades**. Una persona o un agente de IA ya no sabe cuál vale, y el diseño y la app se separan poco a poco sin que nadie lo note.

Además, Figma no siempre puede guardar todo lo que tiene el código. En el plan Starter, por ejemplo, cada colección de variables solo tiene **un modo**, así que el modo oscuro de los tokens semánticos no cabe.

## Decisión

### 1. Los tokens y los contratos mandan

- **`tokens/tokens.json`** es la única fuente de los valores y los nombres de los tokens.
- **`contracts/`** es la única fuente de lo que es cada componente: sus props, estados, partes, tokens y reglas de uso. Los nombres de sus props salen de `docs/prop-map.md` (ADR-002).

### 2. Figma y Storybook son reflejos

- **Storybook** refleja el código, y el código cumple los tokens y los contratos.
- **Figma** refleja los tokens y los contratos, y se llena con las skills de `.claude/skills/`: `tokens-to-figma` y, cuando existan, `icons-to-figma` y `components-to-figma`.

Un reflejo nunca se edita a mano para cambiar Prisma.

### 3. Si no coinciden, se actualiza el reflejo

- **Si Figma no coincide con los tokens, se actualiza Figma**, con su skill. Los tokens no se cambian para que encajen con Figma.
- **Si Storybook no coincide con un contrato, se arregla el código o la historia.** El contrato no se cambia para que encaje con lo que se ve.
- **Para cambiar Prisma desde el diseño**, lo que se prueba en Figma se propone como un cambio de `tokens/tokens.json` o de un contrato, en una PR. Como cualquier token nuevo o cambio de contrato, lo aprueba una persona (AGENTS.md, Permisos). Después, Figma se pone al día con la skill.

### 4. Cómo se sabe que coinciden

`figma/variables.json` guarda lo último que se pasó a Figma: la fecha (`syncedAt`), el commit de los tokens y cada variable con su nombre y su nombre del código. Tokens y Figma coinciden cuando:

- cada token de `tokens/tokens.json` tiene su variable en `figma/variables.json`, con el mismo nombre. Se exceptúan los que la skill no pasa como variables: los breakpoints, y las sombras, que pasan a estilos;
- y su `commit` es el último que cambió `tokens/tokens.json`.

Una PR que cambia `tokens/tokens.json` pasa también la skill y trae el `figma/variables.json` nuevo. Si quien la hace no tiene acceso a Figma, lo hace la PR siguiente, antes de cualquier otro cambio de tokens.

### 5. Lo que Figma no puede guardar

Si el plan de Figma no permite algo que tienen los tokens, como el modo oscuro en el plan Starter, la diferencia **se apunta** en `figma/variables.json`, en `limitations`, con qué falta y por qué. Una diferencia apuntada no cuenta como diferencia. Se pasa en cuanto Figma lo permita.

## Consecuencias

### Lo que ganamos

- **Una sola verdad:** para saber cuánto vale un color o qué props tiene un componente, se mira el repositorio, nunca Figma.
- **Figma se puede regenerar** en cualquier momento con las skills, sin miedo a perder nada.
- **Las diferencias se ven:** `figma/variables.json` dice qué hay en Figma y desde cuándo, y una revisión puede compararlo con los tokens.

### Lo que cuesta

- **Figma no se puede usar para cambiar Prisma directamente:** cada cambio pasa por una PR y después por la skill.
- **Hay que pasar la skill después de cada cambio de tokens,** y eso necesita un ordenador con Figma conectado.
- **En el plan Starter, Figma no tiene el modo oscuro** de los tokens semánticos. Queda apuntado hasta que el plan lo permita.
