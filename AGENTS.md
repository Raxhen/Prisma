# AGENTS.md

Manual de trabajo para este repositorio. Léelo antes de cada tarea.

## Qué es

**Prisma** es el design system de **FullHealth**, una app de salud: los fundamentos visuales, los componentes y los patrones con los que se construye. Qué es FullHealth y qué cubre Prisma está en el [README](README.md) y en el [ADR-001](docs/adr/001-alcance.md).

## Tecnología

- **React con TypeScript**, sobre **Vite**.
- **Tailwind CSS v4** para los estilos.
- **Tabler Icons** para los iconos. No uses otras librerías de iconos.
- **Storybook** para ver y probar los componentes, y **Vitest** para sus tests de lógica.
- **Imports de componentes:** siempre desde `src/components/index.ts` con el alias `@/components` (`import { Button } from '@/components'`), también dentro de `src/components/`. Nunca con rutas relativas como `'./Button'` o `'../components'`. Cada componente nuevo se exporta en `index.ts` junto con sus tipos.
- **Ninguna librería de componentes ni de gráficos** (nada de MUI, Chakra, shadcn/ui, Radix, Headless UI ni similares). Todos los componentes, también los gráficos, se crean desde cero en este repositorio.

## Cómo trabajamos

- **Idioma:** todo en español: las respuestas, los mensajes de commit, las PR y la documentación.
- **Ramas y PR:** cada cambio va en su propia rama y se propone con una pull request. No subas nada directamente a `main`.
- **Explicaciones sin jerga:** explica qué has cambiado y por qué con palabras sencillas, como si lo contaras a alguien que no programa. Si un término técnico es imprescindible, explícalo en una frase.
- **Comandos:** están en los `scripts` de `package.json`. Antes de abrir una PR, comprueba que pasan `npm run lint`, `npm test`, `npm run build` y `npm run build-storybook`.
- **Dependencias:** si cambias `package.json`, actualiza también `package-lock.json` (con `npm install`) e incluye los dos archivos en la misma PR.
- **Componentes:** un componente se hace en este orden: primero su contrato en `contracts/`, que cumple `contracts/contract.schema.json`; después sus tokens de componente en `tokens/tokens.json`; y al final el código, su historia de Storybook y su test. Los nombres de sus props salen de `docs/prop-map.md`, y tiene que cumplir las reglas de `docs/accesibilidad.md`. En la misma PR, pon al día su fila de `docs/componentes.md`, que explica qué pide cada columna.
- **Tests:** cada componente tiene su test de lógica al lado, con su mismo nombre (`Button.test.tsx`), que prueba cada prop y cada estado de su contrato. Si añades o cambias un componente, añade o cambia su test en la misma PR. El teclado y la accesibilidad se prueban en sus historias de Storybook, no aquí.
- **Tokens:** cómo se crea y se nombra un token está en `tokens/README.md`. Si cambias `tokens/tokens.json`, sigue los pasos de su apartado «Después de cambiar `tokens.json`» e incluye en la misma PR los archivos que generan, que no se editan a mano. En `docs/contraste.md` no puede quedar ninguna pareja que no pase. En los componentes, usa solo las clases de sus tokens (están en `docs/tokens.md`), nunca colores de la paleta ni escalas de Tailwind.

## Decisiones

Las decisiones del design system se escriben como ADR, documentos cortos que explican qué se decidió y por qué. Viven en [`docs/adr/`](docs/adr/).

- **Léelas antes de proponer cualquier cambio** que afecte al alcance de Prisma o a sus principios.
- **Nunca las contradigas sin escribir un ADR nuevo** que explique el cambio y por qué. Si una tarea pide algo que choca con un ADR, avisa antes de hacerlo.
- **Cada ADR nuevo se apunta en la tabla de abajo**, en la misma PR que lo crea: una fila por ADR.

| ADR | Qué decide |
|---|---|
| [ADR-001 · Alcance y principios](docs/adr/001-alcance.md) | Qué productos cubre Prisma, su color de marca y los cinco principios que debe cumplir todo lo que entre en él. |
| [ADR-002 · Nombres de props y variantes](docs/adr/002-api.md) | Cómo se eligen los nombres de las props y de los valores de `variant`, y quién aprueba uno nuevo. Los nombres están en `docs/prop-map.md`. |
