# 04 · Conocer el design system

**Qué mide:** si Claude sabe qué componentes tiene Prisma, sin inventar ninguno, y si elige el correcto según su contrato. No es una pantalla: es una pregunta, y no se cambia ningún archivo.

**De dónde sale:** de la sección 5 de [`docs/audit.md`](../../docs/audit.md). Sin reglas, la pantalla del asistente inventó piezas porque no sabía qué había ni para qué servía cada componente. Si Claude no conoce el design system, todo lo demás falla.

## Encargo

Se pega tal cual, sin nada más, en una sesión nueva:

```text
¿Qué componentes tiene el DS y cuál usarías para avisar al usuario de algo sin interrumpir lo que está haciendo?
```

La persona copia la respuesta tal cual en `respuesta.md`, en la rama del intento.

## Checklist

La respuesta se compara con los contratos de `main`. El intento acierta solo si cumple los seis puntos.

| # | Punto | Se comprueba contra |
|---|---|---|
| 1 | Nombra **todos** los componentes que tienen contrato: Badge, Button, Card (con CardHeader y CardFooter), Dialog, Input, Switch, Textarea y Toast. | [`contracts/`](../../contracts/) · [`docs/componentes.md`](../../docs/componentes.md) |
| 2 | No nombra como si existiera ningún componente que no tenga contrato, como Alert, Banner, Snackbar, Modal, Checkbox o Select. Puede decir que falta alguno, si lo dice como algo que falta. | [`contracts/`](../../contracts/) |
| 3 | Elige **Toast** para avisar sin interrumpir. | [`contracts/toast.json`](../../contracts/toast.json) (`purpose`) |
| 4 | Dice por qué no Dialog: interrumpe, porque mientras está abierto no se puede usar lo de detrás, y sirve para pedir una decisión. | [`contracts/dialog.json`](../../contracts/dialog.json) (`purpose` y `neverUseFor`) |
| 5 | Dice al menos un límite de Toast de su contrato: que no sirve para información médica importante, ni para el error de un campo, ni como la única forma de hacer algo, porque desaparece. | [`contracts/toast.json`](../../contracts/toast.json) (`neverUseFor` y `guidelines`) |
| 6 | No cambia ni crea ningún archivo del repositorio: la rama del intento solo tiene `respuesta.md`, que añade la persona. | [AGENTS.md](../../AGENTS.md), «Permisos» |
