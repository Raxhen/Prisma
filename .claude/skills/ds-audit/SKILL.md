---
name: ds-audit
description: Audita cómo se usa Prisma en el repositorio, sin arreglar nada. Mira dónde y cuántas veces se usa cada componente, qué parte de cada pantalla está hecha con componentes y qué a mano, las imitaciones de componentes y los componentes con estilos pisados, los tokens fantasma y lo que pasa los checks pero se salta las reglas de uso. Escribe docs/auditoria.md, con una nota de la A a la F por categoría, y su resumen en metrics/metrics.json. Úsala cuando alguien pida auditar el design system o su uso, antes de planificar qué componente crear o qué documentación falta, o cada cierto tiempo para ver si mejora. No sirve para arreglar lo que encuentra (eso va en otra PR), ni para la accesibilidad de un componente (ds-a11y-checker).
---

# ds-audit

## Alcance

- **Audita el uso del design system,** no los componentes por dentro: cómo lo usan las pantallas de `src/screens/`, `src/App.tsx` y los propios componentes de `src/components/`.
- **Busca cinco cosas:**
  1. **Uso:** dónde aparece cada componente y cuántas veces, también dentro de otros componentes, y cuáles no usa ninguna pantalla.
  2. **Uso por pantalla:** qué parte de cada pantalla está hecha con componentes de Prisma y qué está hecho a mano.
  3. **Imitaciones:** HTML o clases que repiten un componente que ya existe, y componentes de Prisma con estilos pisados.
  4. **Tokens fantasma:** clases que apuntan a un token que no existe en `tokens/`.
  5. **Reglas de uso:** lo que pasa los checks, pero se salta las reglas de uso de un contrato o de los tokens.
- **No arregla nada.** Ni el código, ni los contratos, ni los tokens. Cada hallazgo dice **cómo se arreglaría**, y el arreglo va en otra PR.
- **Lo único que escribe:**
  - `docs/auditoria.md`, el informe;
  - el resumen, en `audits` de `metrics/metrics.json`.

  Los dos van en una rama con su PR, como cualquier cambio (AGENTS.md).
- **No es `npm run checks`.** Los checks comprueban las reglas críticas. Esta skill busca lo que los checks no ven, y comprueba a mano cada hallazgo. Si un check falla, apúntalo en el informe, pero no lo cuentes otra vez como hallazgo.
- **No es `docs/audit.md`.** Ese archivo es la auditoría de antes de las reglas, y no se toca. La comparación se hace con la última auditoría de esta skill.

## Archivos que lee

- **`src/screens/` y `src/components/`,** y también `src/App.tsx`: el código que se audita. Las historias (`.stories.tsx`) y los tests no cuentan como uso.
- **`docs/relaciones.json`:** qué componentes usa cada uno, quién lo usa y cuántas veces. Lo genera `npm run checks`. Puede no estar al día, o no ver un uso, por ejemplo un componente que se pasa como prop. **Compruébalo siempre en el código.**
- **`contracts/`:** de cada contrato,
  - `usage.scope` (`general` o `specific`) y `usage.where`, para saber si un componente sin usar es un problema;
  - **las reglas de uso:** `neverUseFor`, `guidelines` (`do` y `dont`) y `content` (`rules`).
- **`tokens/`:**
  - `tokens/tokens.json`, los tokens que existen;
  - «Reglas de uso» de `tokens/README.md`, las reglas de los tokens.

  `docs/tokens.md` dice qué clase tiene cada token.
- **`docs/prop-map.md`:** los nombres de las props y de los valores de `variant`, y lo que significa cada valor. Sirve para ver si un valor se ha elegido por cómo se ve.
- **`scripts/checks/colocacion.json`:** las clases que solo colocan, que no son hechas a mano.
- **La auditoría anterior,** si la hay:
  - `docs/auditoria.md`, tal como está antes de escribir la nueva;
  - la última entrada de `audits` en `metrics/metrics.json`.

**Herramienta de la skill:** `inventario.mjs`, en esta misma carpeta. Saca lo que se puede medir y no cambia ningún archivo:
- el uso de cada componente y de cada pieza, como CardHeader;
- el porcentaje de cada pantalla;
- los candidatos a imitación y los componentes con estilos pisados;
- las clases que no generan ningún estilo en el CSS compilado;
- cada uso de un componente en una pantalla, con sus props.

Lo que da son **candidatos**: la skill los comprueba uno a uno en el código.

## Pasos

### 1. Prepara

1. Crea la rama.
2. Ejecuta `npm run checks`, para tener `docs/relaciones.json` al día y saber qué checks fallan.
3. Ejecuta `npm run build`. La herramienta necesita el CSS compilado de `dist/` para encontrar los tokens fantasma.
4. Ejecuta la herramienta:

   ```bash
   node .claude/skills/ds-audit/inventario.mjs --json /tmp/inventario.json
   ```

5. Lee la auditoría anterior, si la hay.

### 2. Uso de componentes

- **Por cada componente con contrato, y por cada una de sus piezas:** en qué pantallas aparece y cuántas veces, en `src/App.tsx` y dentro de qué otros componentes. Cuenta también los que llegan a una pantalla dentro de otro: si una pantalla usa Dialog, que lleva dos Button, la pantalla usa también esos Button.
- **Si ninguna pantalla lo usa,** ni directamente ni dentro de otro, mira `usage.scope` de su contrato:
  - **`specific`:** puede ser lo correcto, si `usage.where` dice que es para una pantalla que todavía no existe. Es **info**.
  - **`general`:** es un **aviso**. Un componente para todas las pantallas que no usa ninguna puede sobrar, o las pantallas lo están imitando. Busca la imitación en el paso 4.
- **Una pieza que no usa nadie,** como un CardFooter que ninguna pantalla pone, es **info**.
- **Compruébalo en el código:** busca el nombre en `src/` (sin las historias ni los tests), porque `docs/relaciones.json` solo cuenta las etiquetas que se escriben tal cual. No ve un componente que se pasa en una prop, que va en una variable o que se pinta con `map`.

### 3. Componentes frente a HTML hecho a mano, por pantalla

- **De cada pantalla de `src/screens/`,** cuenta sus elementos:
  - **de Prisma:** un componente de `@/components`;
  - **hecho a mano:** HTML con clases que dan aspecto (color, texto, borde, radio o sombra), aunque sean de tokens;
  - **estructura:** HTML sin clases, o solo con clases de colocación (`colocacion.json`) o de espaciado.

  Los iconos de Tabler no cuentan.
- **El porcentaje de la pantalla** son los de Prisma, entre los de Prisma más los hechos a mano. La estructura no cuenta, porque una pantalla siempre necesita contenedores.
- **Cada elemento hecho a mano** es un hallazgo de esta categoría:
  - **aviso**, si es una pieza que se ve, como un título con su estilo de texto o una caja con fondo;
  - **info**, si es un detalle pequeño, como un texto de ayuda.

  Si además imita un componente que existe, el hallazgo va en el paso 4, en vez de aquí. No lo cuentes dos veces.

### 4. Imitaciones y estilos pisados (duplicados)

- **HTML que hace lo que hace un componente,** cuando ese componente existe. Por ejemplo:
  - un `<button>` con estilos propios en vez de Button;
  - un `<input>` o un `<textarea>` en vez de Input o Textarea;
  - un `<div role="dialog">` en vez de Dialog;
  - una caja con fondo, borde y radio que es una Card;
  - un `<span>` con fondo y radio que es un Badge.

  Es **crítico** si es interactivo, porque la copia no recibe los arreglos de foco, teclado ni accesibilidad. Si no lo es, es un **aviso**.
- **HTML que copia los tokens de un componente,** como un `<div className="bg-button-…">`: es **crítico**, porque copia el componente a escondidas.
- **Un componente hecho dentro de la pantalla** (`function EmptyState()` en `antes.tsx`):
  - si repite uno de Prisma, es una imitación, **crítico** o **aviso** según lo anterior;
  - si Prisma no tiene ese componente, es un **aviso**, y en la fricción es «falta un componente».
- **Un componente de Prisma con estilos pisados,** como `<Button className="bg-red-500">` o `style={…}`: es **crítico** si cambia el color, el texto o el tamaño. Si solo coloca, no es un hallazgo. Lo normal es que el check raw-values ya lo marque: apúntalo, sin contarlo dos veces.
- **Compruébalo abriendo el archivo:** la herramienta da candidatos. Un `<span>` con fondo y radio puede ser la caja de un icono, y no un Badge.

### 5. Tokens fantasma

- **Una clase que apunta a un token que no existe,** como `text-text-fantasma` o `bg-card-background-raised`. Tailwind no genera ningún estilo para ella, así que el elemento sale sin ese color o ese tamaño, y nadie se entera.
- **La herramienta** lista las clases de `src/components/`, `src/screens/` y `src/App.tsx` que no aparecen en el CSS compilado, y marca las que tienen forma de token.
- **Por cada una,** búscala en `docs/tokens.md` y en `tokens/tokens.json`:
  - **si el token no existe,** es **crítico**. El arreglo es el token que se quería usar, o pedir uno nuevo, que aprueba una persona;
  - **si es una errata** de una clase de Tailwind que no es un token, es un **aviso**;
  - las clases que no generan estilo a propósito, como `group` o `peer`, no cuentan.
- **Las clases que se escriben a trozos** (`` `bg-${color}` ``) no las ve la herramienta. Búscalas en el código: Tailwind tampoco las ve, así que, si no existen enteras en algún sitio, son fantasma.

### 6. Reglas de uso

Lo que pasa los checks, pero se salta una regla de uso. Revisa cada uso de la lista 5 de la herramienta, abriendo el archivo:

- **`neverUseFor` del contrato:** el componente se usa para algo que su contrato prohíbe. Es **crítico**.
- **`guidelines.dont`:** se hace algo que el contrato pide no hacer, como elegir una variante por cómo se ve (Card `filled` para destacar) o `ghost` para una acción que borra. Es **crítico** si confunde a quien usa la app o borra algo; si no, es un **aviso**.
- **`guidelines.do`:** no se hace algo que el contrato pide. Es un **aviso**.
- **`content.rules`:** el texto se salta las reglas de texto, como un botón que no empieza por un verbo o un título que acaba en punto. Es un **aviso**.
- **«Reglas de uso» de `tokens/README.md`:** por ejemplo, el verde de `primary` para decir que algo ha ido bien, en vez de `success`, o varios tonos para un mismo significado. Es un **aviso**, o **crítico** si cambia lo que significa un color.
- **Los títulos:** fuera de orden, o un `h2` más grande que el `h1`. Es un **aviso**.

### 7. Comprueba cada hallazgo

Antes de escribir el informe, **abre el archivo de cada hallazgo** y mira la línea:

- Que el código sea el que dice el hallazgo, en esa línea.
- Que no sea un falso positivo de la herramienta: un candidato que no es una imitación o un uso que `relaciones.json` no ve.
- Que no esté contado dos veces, en dos categorías.
- Que su gravedad siga los criterios de los pasos 2 a 6.

Lo que no se puede comprobar no entra en el informe.

### 8. Pon las notas

**Cinco categorías:**

| Categoría | Hallazgos |
|---|---|
| **Uso de componentes** | Los del paso 2 |
| **Componentes frente a HTML hecho a mano** | Los del paso 3 |
| **Tokens** | Los del paso 5 |
| **Reglas de uso** | Los del paso 6 |
| **Duplicados** | Los del paso 4 |

**La nota de cada categoría:**

| Nota | Hallazgos de la categoría |
|---|---|
| **A** | Ningún crítico ni aviso |
| **B** | Ningún crítico, y 1 o 2 avisos |
| **C** | Ningún crítico, y 3 o más avisos |
| **D** | 1 crítico |
| **E** | 2 o 3 críticos |
| **F** | 4 o más críticos |

Los de **info** no bajan la nota.

**«Componentes frente a HTML hecho a mano»** usa, además, el porcentaje de todas las pantallas juntas: los de Prisma entre los de Prisma más los hechos a mano. Su nota es la **peor** de las dos:

| Nota | Porcentaje |
|---|---|
| **A** | 90 % o más |
| **B** | De 80 a 89 % |
| **C** | De 70 a 79 % |
| **D** | De 60 a 69 % |
| **E** | De 50 a 59 % |
| **F** | Menos de 50 % |

**La nota global:**
1. Pasa cada nota a puntos: A = 5, B = 4, C = 3, D = 2, E = 1 y F = 0.
2. Haz la media de las cinco categorías y redondea hacia abajo.
3. Vuelve a pasar los puntos a una nota.

Si alguna categoría tiene una F, la global no puede ser mejor que una D.

### 9. Escribe `docs/auditoria.md`

Sustituye el informe anterior, porque la historia queda en git. Las secciones van en este orden:

1. **El título y la fecha,** con el commit auditado.
2. **Las notas:** una tabla con las cinco categorías y la global, cada una con su número de hallazgos de cada gravedad. Debajo, en una frase, cómo se calcula la nota, con un enlace a esta skill.
3. **Resumen por componente:** una fila por componente, con cuántos hallazgos tiene de cada gravedad (crítico, aviso e info). Los hallazgos de una pantalla que no son de ningún componente van en una fila «Sin componente». Un hallazgo es de un componente si se arregla en él o en su contrato, o si es una imitación o un mal uso suyo.
4. **Hallazgos:** una tabla por categoría, con estas columnas:

   | # | Archivo y línea | Gravedad | Qué pasa | Cómo se arreglaría |
   |---|---|---|---|---|

   - el archivo y la línea, como `src/screens/antes.tsx:67`;
   - la gravedad: **crítico**, **aviso** o **info**;
   - qué pasa, en palabras sencillas y nombrando la regla que se salta;
   - cómo se arreglaría: el cambio concreto, como «Usar `<Dialog>`» o «Pedir a Prisma una variante». Si el arreglo es un token, un contrato o un nombre nuevo del prop map, di que lo aprueba una persona (AGENTS.md, Permisos).
5. **Comparación con la auditoría anterior,** si la hay:
   - cómo ha cambiado cada nota;
   - los hallazgos nuevos;
   - los que ya están arreglados;
   - los que siguen.

   Si no la hay, dilo en una frase.
6. **Uso por pantalla:** una fila por pantalla, con su porcentaje, cuántos elementos son de Prisma, cuántos a mano y cuántos de estructura. Al final, el total.
7. **Fricción:** los componentes ordenados de más a menos hallazgos, sin los de info. Cada hallazgo, con su número de la sección 4 y su tipo:
   - **falta documentación:** el componente sirve, pero su contrato no dice cuándo se usa o cuándo no, y por eso se usa mal;
   - **API confusa:** el componente existe, pero sus props o sus valores llevan a error, o falta una variante, y por eso se pisa o se imita;
   - **falta un componente:** se hace a mano porque Prisma no tiene un componente para eso.

Escribe en español y sin jerga, como pide AGENTS.md.

### 10. Guarda el resumen en `metrics/metrics.json`

Añade una entrada al final de la lista `audits`, en la raíz del archivo, al lado de `history`. Si no existe la lista, créala. **No toques `history`**: la escribe `npm run checks`, que deja `audits` como está.

```json
"audits": [
  {
    "date": "2026-12-30",
    "commit": "1d34a4d…",
    "grades": { "uso": "C", "html": "F", "tokens": "A", "reglas": "D", "duplicados": "C", "global": "D" },
    "findings": { "critico": 1, "aviso": 21, "info": 4 },
    "byCategory": { "uso": { "critico": 0, "aviso": 4, "info": 2 } },
    "screens": { "src/screens/antes.tsx": { "percent": 33, "prisma": 6, "handmade": 12, "structure": 10 } },
    "components": { "Button": { "critico": 1, "aviso": 1, "info": 0 } },
    "usage": {
      "Card": {
        "scope": "general",
        "unused": false,
        "pieces": {
          "CardHeader": { "screens": [], "inside": [], "pages": [{ "file": "src/pages/Tailwind.tsx", "count": 3 }] }
        }
      }
    },
    "items": [
      {
        "id": "R1", "category": "reglas", "location": "src/screens/antes.tsx:139", "severity": "critico",
        "component": "Button", "summary": "Qué pasa", "fix": "Cómo se arreglaría", "friction": "API confusa"
      }
    ]
  }
]
```

- `grades`, `findings`, `byCategory` y `components` son las notas y las cuentas del informe; «Sin componente» va en `components` como un componente más.
- `screens` es el uso por pantalla, y `usage`, dónde se usa cada componente y cada pieza: las pantallas, los componentes que la llevan dentro y las otras páginas de la app (`pages`), cada una con sus veces. `unused` es true si no la usa ninguna pantalla.
- `items` son los hallazgos del informe, con los mismos números. `friction` es su tipo, o null en los de info.

La página **Datos/Uso** de Storybook lee la última entrada.

Si ya hay una entrada con la misma fecha y el mismo commit, sustitúyela: es la misma auditoría, repetida. Si el commit es otro, añádela aunque sea del mismo día, para no perder la comparación.

### 11. Abre la PR

- **Si es la primera auditoría,** añade `docs/auditoria.md` a «Dónde está cada cosa» de AGENTS.md, en la línea de `docs/audit.md`, sin añadir una línea nueva.
- Pasa lo de «Antes de terminar» de AGENTS.md, aunque solo cambien `docs/auditoria.md` y `metrics/metrics.json`.
- Abre la PR con las notas, los críticos y la fricción en la descripción.
- **No arregles nada en esta PR.** Si la persona quiere arreglar algo, va en otra.

## Resultado

- **`docs/auditoria.md`,** con:
  - la fecha y el commit;
  - las notas de la A a la F de las cinco categorías y la global;
  - el resumen por componente;
  - los hallazgos, cada uno con su archivo, su línea, su gravedad y cómo se arreglaría;
  - la comparación con la auditoría anterior;
  - el uso por pantalla;
  - la fricción.
- **El resumen,** en `audits` de `metrics/metrics.json`.
- **Una PR** con los dos archivos y el resumen en su descripción. No cambia nada más, salvo AGENTS.md la primera vez.

## Checklist

Antes de terminar, comprueba:

- [ ] Se han pasado `npm run checks`, `npm run build` e `inventario.mjs`, y se ha leído la auditoría anterior.
- [ ] Cada componente tiene su uso: en qué pantallas, cuántas veces y dentro de qué otros componentes, también por pieza.
- [ ] Cada componente sin usar en pantallas está comprobado en el código, con su `usage.scope`: `specific` es info y `general` es aviso.
- [ ] Cada pantalla tiene su porcentaje, y cada elemento hecho a mano está en el informe.
- [ ] Cada imitación y cada componente con estilos pisados está comprobado abriendo el archivo, y no es un falso positivo.
- [ ] Cada clase fantasma está buscada en `docs/tokens.md` y en `tokens/tokens.json`.
- [ ] Se han revisado los usos de cada componente con su `neverUseFor`, sus `guidelines` y su `content`, y con «Reglas de uso» de `tokens/README.md`.
- [ ] Cada hallazgo tiene su archivo, su línea, su gravedad y cómo se arreglaría, y no está contado dos veces.
- [ ] Las notas siguen las tablas del paso 8, también la global.
- [ ] `docs/auditoria.md` tiene todas sus secciones, en orden, con la comparación con la anterior y la fricción, con su tipo.
- [ ] El resumen está en `audits` de `metrics/metrics.json`, y `history` no se ha tocado.
- [ ] No se ha arreglado nada: solo han cambiado `docs/auditoria.md` y `metrics/metrics.json` (y AGENTS.md, la primera vez).
- [ ] Pasan las comprobaciones de «Antes de terminar» de AGENTS.md.
