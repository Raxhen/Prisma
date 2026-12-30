# Tokens y clases de Tailwind

> **Archivo generado** por `scripts/build-tokens.mjs` a partir de `tokens/tokens.json`. No lo edites a mano: cambia `tokens/tokens.json` y ejecuta `npm run tokens`.

Esta tabla dice, para cada token semántico y de componente, qué **variable CSS** tiene (en `src/styles/tokens.css`) y con qué **clase de Tailwind** se usa (la crea `src/styles/theme.css`). Los tokens primitivos no tienen clase: los componentes nunca los usan directamente.

## Cómo se forman los nombres de las clases

La clase es **la utilidad de Tailwind + el nombre del token**, sin las partes `default` y `rest`, que son las normales:

| Tipo de token | Utilidad | Ejemplo |
|---|---|---|
| Color de fondo | `bg-` | `semantic.color.background.primary.default.rest` → `bg-background-primary` |
| Color de texto | `text-` | `semantic.color.text.neutral.subtle.rest` → `text-text-neutral-subtle` |
| Color de icono | `text-` (para el icono, `[&_svg]:text-…`) | `semantic.color.icon.neutral.default.rest` → `text-icon-neutral` |
| Color de borde | `border-` | `semantic.color.border.neutral.strong.rest` → `border-border-neutral-strong` |
| Anillo de foco doble | `focus-ring-` | `semantic.color.focus.primary.default.rest` → `focus-ring-primary`: `focus.neutral` por dentro, pegado al componente, y el anillo de color por fuera, los dos con el grosor `border-width.focus` |
| Color de foco suelto | `outline-` | `semantic.color.focus.primary.default.rest` → `outline-focus-primary` |
| Estilo de texto (tamaño, altura de línea y peso juntos) | `text-` | `semantic.font-size.heading` → `text-heading` |
| Espaciado | `p-`, `m-`, `gap-`… | `semantic.spacing.md` → `p-space-md`, `gap-space-md`… |
| Tamaño de icono | `size-` (para el icono de dentro, `[&_svg]:size-…`) | `semantic.icon-size.md` → `size-icon-size-md` |
| Radio | `rounded-` | `semantic.radius.md` → `rounded-radius-md` |
| Grosor de borde | `border-width-` y `outline-width-` | `semantic.border-width.default` → `border-width-default` |
| Sombra | `shadow-` | `semantic.shadow.elevation.md` → `shadow-elevation-md` |
| De componente | La misma utilidad, con el componente delante | `component.button.background.primary.default.hover` → `bg-button-background-primary-hover` |

Ninguna clase se llama igual que una de las que ya trae Tailwind, y las escalas de Tailwind (`text-sm`, `p-4`, `rounded-lg`…) no cambian.

**Modo oscuro:** las clases cambian solas cuando un elemento (por ejemplo, `<html>`) tiene `data-theme="dark"`.

## Semánticos

### Colores

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.color.background.neutral.default.rest` | `--semantic-color-background-neutral-default-rest` | `bg-background-neutral` |
| `semantic.color.background.neutral.default.hover` | `--semantic-color-background-neutral-default-hover` | `bg-background-neutral-hover` |
| `semantic.color.background.neutral.default.active` | `--semantic-color-background-neutral-default-active` | `bg-background-neutral-active` |
| `semantic.color.background.neutral.default.disabled` | `--semantic-color-background-neutral-default-disabled` | `bg-background-neutral-disabled` |
| `semantic.color.background.neutral.subtle.rest` | `--semantic-color-background-neutral-subtle-rest` | `bg-background-neutral-subtle` |
| `semantic.color.background.neutral.strong.rest` | `--semantic-color-background-neutral-strong-rest` | `bg-background-neutral-strong` |
| `semantic.color.background.neutral.inverse.rest` | `--semantic-color-background-neutral-inverse-rest` | `bg-background-neutral-inverse` |
| `semantic.color.background.neutral.overlay.rest` | `--semantic-color-background-neutral-overlay-rest` | `bg-background-neutral-overlay` |
| `semantic.color.background.primary.default.rest` | `--semantic-color-background-primary-default-rest` | `bg-background-primary` |
| `semantic.color.background.primary.default.hover` | `--semantic-color-background-primary-default-hover` | `bg-background-primary-hover` |
| `semantic.color.background.primary.default.active` | `--semantic-color-background-primary-default-active` | `bg-background-primary-active` |
| `semantic.color.background.primary.subtle.rest` | `--semantic-color-background-primary-subtle-rest` | `bg-background-primary-subtle` |
| `semantic.color.background.info.default.rest` | `--semantic-color-background-info-default-rest` | `bg-background-info` |
| `semantic.color.background.info.subtle.rest` | `--semantic-color-background-info-subtle-rest` | `bg-background-info-subtle` |
| `semantic.color.background.success.default.rest` | `--semantic-color-background-success-default-rest` | `bg-background-success` |
| `semantic.color.background.success.subtle.rest` | `--semantic-color-background-success-subtle-rest` | `bg-background-success-subtle` |
| `semantic.color.background.warning.default.rest` | `--semantic-color-background-warning-default-rest` | `bg-background-warning` |
| `semantic.color.background.warning.subtle.rest` | `--semantic-color-background-warning-subtle-rest` | `bg-background-warning-subtle` |
| `semantic.color.background.danger.default.rest` | `--semantic-color-background-danger-default-rest` | `bg-background-danger` |
| `semantic.color.background.danger.default.hover` | `--semantic-color-background-danger-default-hover` | `bg-background-danger-hover` |
| `semantic.color.background.danger.default.active` | `--semantic-color-background-danger-default-active` | `bg-background-danger-active` |
| `semantic.color.background.danger.subtle.rest` | `--semantic-color-background-danger-subtle-rest` | `bg-background-danger-subtle` |
| `semantic.color.text.neutral.default.rest` | `--semantic-color-text-neutral-default-rest` | `text-text-neutral` |
| `semantic.color.text.neutral.default.disabled` | `--semantic-color-text-neutral-default-disabled` | `text-text-neutral-disabled` |
| `semantic.color.text.neutral.strong.rest` | `--semantic-color-text-neutral-strong-rest` | `text-text-neutral-strong` |
| `semantic.color.text.neutral.subtle.rest` | `--semantic-color-text-neutral-subtle-rest` | `text-text-neutral-subtle` |
| `semantic.color.text.neutral.inverse.rest` | `--semantic-color-text-neutral-inverse-rest` | `text-text-neutral-inverse` |
| `semantic.color.text.primary.default.rest` | `--semantic-color-text-primary-default-rest` | `text-text-primary` |
| `semantic.color.text.primary.inverse.rest` | `--semantic-color-text-primary-inverse-rest` | `text-text-primary-inverse` |
| `semantic.color.text.info.default.rest` | `--semantic-color-text-info-default-rest` | `text-text-info` |
| `semantic.color.text.info.inverse.rest` | `--semantic-color-text-info-inverse-rest` | `text-text-info-inverse` |
| `semantic.color.text.success.default.rest` | `--semantic-color-text-success-default-rest` | `text-text-success` |
| `semantic.color.text.success.inverse.rest` | `--semantic-color-text-success-inverse-rest` | `text-text-success-inverse` |
| `semantic.color.text.warning.default.rest` | `--semantic-color-text-warning-default-rest` | `text-text-warning` |
| `semantic.color.text.warning.inverse.rest` | `--semantic-color-text-warning-inverse-rest` | `text-text-warning-inverse` |
| `semantic.color.text.danger.default.rest` | `--semantic-color-text-danger-default-rest` | `text-text-danger` |
| `semantic.color.text.danger.inverse.rest` | `--semantic-color-text-danger-inverse-rest` | `text-text-danger-inverse` |
| `semantic.color.icon.neutral.default.rest` | `--semantic-color-icon-neutral-default-rest` | `text-icon-neutral` |
| `semantic.color.icon.neutral.default.disabled` | `--semantic-color-icon-neutral-default-disabled` | `text-icon-neutral-disabled` |
| `semantic.color.icon.neutral.subtle.rest` | `--semantic-color-icon-neutral-subtle-rest` | `text-icon-neutral-subtle` |
| `semantic.color.icon.neutral.inverse.rest` | `--semantic-color-icon-neutral-inverse-rest` | `text-icon-neutral-inverse` |
| `semantic.color.icon.primary.default.rest` | `--semantic-color-icon-primary-default-rest` | `text-icon-primary` |
| `semantic.color.icon.primary.inverse.rest` | `--semantic-color-icon-primary-inverse-rest` | `text-icon-primary-inverse` |
| `semantic.color.icon.info.default.rest` | `--semantic-color-icon-info-default-rest` | `text-icon-info` |
| `semantic.color.icon.info.inverse.rest` | `--semantic-color-icon-info-inverse-rest` | `text-icon-info-inverse` |
| `semantic.color.icon.success.default.rest` | `--semantic-color-icon-success-default-rest` | `text-icon-success` |
| `semantic.color.icon.success.inverse.rest` | `--semantic-color-icon-success-inverse-rest` | `text-icon-success-inverse` |
| `semantic.color.icon.warning.default.rest` | `--semantic-color-icon-warning-default-rest` | `text-icon-warning` |
| `semantic.color.icon.warning.inverse.rest` | `--semantic-color-icon-warning-inverse-rest` | `text-icon-warning-inverse` |
| `semantic.color.icon.danger.default.rest` | `--semantic-color-icon-danger-default-rest` | `text-icon-danger` |
| `semantic.color.icon.danger.inverse.rest` | `--semantic-color-icon-danger-inverse-rest` | `text-icon-danger-inverse` |
| `semantic.color.border.neutral.default.rest` | `--semantic-color-border-neutral-default-rest` | `border-border-neutral` |
| `semantic.color.border.neutral.strong.rest` | `--semantic-color-border-neutral-strong-rest` | `border-border-neutral-strong` |
| `semantic.color.border.primary.default.rest` | `--semantic-color-border-primary-default-rest` | `border-border-primary` |
| `semantic.color.border.info.default.rest` | `--semantic-color-border-info-default-rest` | `border-border-info` |
| `semantic.color.border.success.default.rest` | `--semantic-color-border-success-default-rest` | `border-border-success` |
| `semantic.color.border.warning.default.rest` | `--semantic-color-border-warning-default-rest` | `border-border-warning` |
| `semantic.color.border.danger.default.rest` | `--semantic-color-border-danger-default-rest` | `border-border-danger` |
| `semantic.color.focus.primary.default.rest` | `--semantic-color-focus-primary-default-rest` | `focus-ring-primary`, `outline-focus-primary` |
| `semantic.color.focus.neutral.default.rest` | `--semantic-color-focus-neutral-default-rest` | `outline-focus-neutral` |

### Tipografía

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.font-size.display` | `--semantic-font-size-display` | `text-display` |
| `semantic.font-size.heading` | `--semantic-font-size-heading` | `text-heading` |
| `semantic.font-size.title` | `--semantic-font-size-title` | `text-title` |
| `semantic.font-size.body` | `--semantic-font-size-body` | `text-body` |
| `semantic.font-size.label` | `--semantic-font-size-label` | `text-label` |
| `semantic.font-size.caption` | `--semantic-font-size-caption` | `text-caption` |
| `semantic.line-height.display` | `--semantic-line-height-display` | `text-display` |
| `semantic.line-height.heading` | `--semantic-line-height-heading` | `text-heading` |
| `semantic.line-height.title` | `--semantic-line-height-title` | `text-title` |
| `semantic.line-height.body` | `--semantic-line-height-body` | `text-body` |
| `semantic.line-height.label` | `--semantic-line-height-label` | `text-label` |
| `semantic.line-height.caption` | `--semantic-line-height-caption` | `text-caption` |
| `semantic.font-weight.display` | `--semantic-font-weight-display` | `text-display` |
| `semantic.font-weight.heading` | `--semantic-font-weight-heading` | `text-heading` |
| `semantic.font-weight.title` | `--semantic-font-weight-title` | `text-title` |
| `semantic.font-weight.body` | `--semantic-font-weight-body` | `text-body` |
| `semantic.font-weight.label` | `--semantic-font-weight-label` | `text-label` |
| `semantic.font-weight.caption` | `--semantic-font-weight-caption` | `text-caption` |

### Espaciado

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.spacing.none` | `--semantic-spacing-none` | `p-space-none` |
| `semantic.spacing.2xs` | `--semantic-spacing-2xs` | `p-space-2xs` |
| `semantic.spacing.xs` | `--semantic-spacing-xs` | `p-space-xs` |
| `semantic.spacing.sm` | `--semantic-spacing-sm` | `p-space-sm` |
| `semantic.spacing.md` | `--semantic-spacing-md` | `p-space-md` |
| `semantic.spacing.lg` | `--semantic-spacing-lg` | `p-space-lg` |
| `semantic.spacing.xl` | `--semantic-spacing-xl` | `p-space-xl` |
| `semantic.spacing.2xl` | `--semantic-spacing-2xl` | `p-space-2xl` |
| `semantic.spacing.3xl` | `--semantic-spacing-3xl` | `p-space-3xl` |
| `semantic.spacing.4xl` | `--semantic-spacing-4xl` | `p-space-4xl` |

### Tamaños de icono

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.icon-size.xs` | `--semantic-icon-size-xs` | `size-icon-size-xs` |
| `semantic.icon-size.sm` | `--semantic-icon-size-sm` | `size-icon-size-sm` |
| `semantic.icon-size.md` | `--semantic-icon-size-md` | `size-icon-size-md` |
| `semantic.icon-size.lg` | `--semantic-icon-size-lg` | `size-icon-size-lg` |
| `semantic.icon-size.container` | `--semantic-icon-size-container` | `size-icon-size-container` |

### Radios

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.radius.none` | `--semantic-radius-none` | `rounded-radius-none` |
| `semantic.radius.sm` | `--semantic-radius-sm` | `rounded-radius-sm` |
| `semantic.radius.md` | `--semantic-radius-md` | `rounded-radius-md` |
| `semantic.radius.lg` | `--semantic-radius-lg` | `rounded-radius-lg` |
| `semantic.radius.xl` | `--semantic-radius-xl` | `rounded-radius-xl` |
| `semantic.radius.full` | `--semantic-radius-full` | `rounded-radius-full` |

### Grosores de borde

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.border-width.default` | `--semantic-border-width-default` | `border-width-default` |
| `semantic.border-width.strong` | `--semantic-border-width-strong` | `border-width-strong` |
| `semantic.border-width.focus` | `--semantic-border-width-focus` | `border-width-focus` |

### Sombras

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `semantic.shadow.elevation.sm` | `--semantic-shadow-elevation-sm` | `shadow-elevation-sm` |
| `semantic.shadow.elevation.md` | `--semantic-shadow-elevation-md` | `shadow-elevation-md` |
| `semantic.shadow.elevation.lg` | `--semantic-shadow-elevation-lg` | `shadow-elevation-lg` |

## De componente

### Button

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.button.background.primary.default.rest` | `--component-button-background-primary-default-rest` | `bg-button-background-primary` |
| `component.button.background.primary.default.hover` | `--component-button-background-primary-default-hover` | `bg-button-background-primary-hover` |
| `component.button.background.primary.default.active` | `--component-button-background-primary-default-active` | `bg-button-background-primary-active` |
| `component.button.background.primary.default.disabled` | `--component-button-background-primary-default-disabled` | `bg-button-background-primary-disabled` |
| `component.button.background.error.default.rest` | `--component-button-background-error-default-rest` | `bg-button-background-error` |
| `component.button.background.error.default.hover` | `--component-button-background-error-default-hover` | `bg-button-background-error-hover` |
| `component.button.background.error.default.active` | `--component-button-background-error-default-active` | `bg-button-background-error-active` |
| `component.button.background.error.default.disabled` | `--component-button-background-error-default-disabled` | `bg-button-background-error-disabled` |
| `component.button.background.secondary.default.rest` | `--component-button-background-secondary-default-rest` | `bg-button-background-secondary` |
| `component.button.background.secondary.default.hover` | `--component-button-background-secondary-default-hover` | `bg-button-background-secondary-hover` |
| `component.button.background.secondary.default.active` | `--component-button-background-secondary-default-active` | `bg-button-background-secondary-active` |
| `component.button.background.secondary.default.disabled` | `--component-button-background-secondary-default-disabled` | `bg-button-background-secondary-disabled` |
| `component.button.background.ghost.default.hover` | `--component-button-background-ghost-default-hover` | `bg-button-background-ghost-hover` |
| `component.button.background.ghost.default.active` | `--component-button-background-ghost-default-active` | `bg-button-background-ghost-active` |
| `component.button.text.primary.default.rest` | `--component-button-text-primary-default-rest` | `text-button-text-primary` |
| `component.button.text.primary.default.disabled` | `--component-button-text-primary-default-disabled` | `text-button-text-primary-disabled` |
| `component.button.text.error.default.rest` | `--component-button-text-error-default-rest` | `text-button-text-error` |
| `component.button.text.error.default.disabled` | `--component-button-text-error-default-disabled` | `text-button-text-error-disabled` |
| `component.button.text.secondary.default.rest` | `--component-button-text-secondary-default-rest` | `text-button-text-secondary` |
| `component.button.text.secondary.default.disabled` | `--component-button-text-secondary-default-disabled` | `text-button-text-secondary-disabled` |
| `component.button.text.ghost.default.rest` | `--component-button-text-ghost-default-rest` | `text-button-text-ghost` |
| `component.button.text.ghost.default.disabled` | `--component-button-text-ghost-default-disabled` | `text-button-text-ghost-disabled` |
| `component.button.icon.primary.default.rest` | `--component-button-icon-primary-default-rest` | `text-button-icon-primary` |
| `component.button.icon.primary.default.disabled` | `--component-button-icon-primary-default-disabled` | `text-button-icon-primary-disabled` |
| `component.button.icon.error.default.rest` | `--component-button-icon-error-default-rest` | `text-button-icon-error` |
| `component.button.icon.error.default.disabled` | `--component-button-icon-error-default-disabled` | `text-button-icon-error-disabled` |
| `component.button.icon.secondary.default.rest` | `--component-button-icon-secondary-default-rest` | `text-button-icon-secondary` |
| `component.button.icon.secondary.default.disabled` | `--component-button-icon-secondary-default-disabled` | `text-button-icon-secondary-disabled` |
| `component.button.icon.ghost.default.rest` | `--component-button-icon-ghost-default-rest` | `text-button-icon-ghost` |
| `component.button.icon.ghost.default.disabled` | `--component-button-icon-ghost-default-disabled` | `text-button-icon-ghost-disabled` |
| `component.button.border.secondary.default.rest` | `--component-button-border-secondary-default-rest` | `border-button-border-secondary` |
| `component.button.border.secondary.default.disabled` | `--component-button-border-secondary-default-disabled` | `border-button-border-secondary-disabled` |
| `component.button.focus.primary.default.rest` | `--component-button-focus-primary-default-rest` | `focus-ring-button-primary`, `outline-button-focus-primary` |
| `component.button.focus.neutral.default.rest` | `--component-button-focus-neutral-default-rest` | `outline-button-focus-neutral` |
| `component.button.spacing.padding-x.sm` | `--component-button-spacing-padding-x-sm` | `px-button-padding-x-sm` |
| `component.button.spacing.padding-x.md` | `--component-button-spacing-padding-x-md` | `px-button-padding-x-md` |
| `component.button.spacing.padding-x.lg` | `--component-button-spacing-padding-x-lg` | `px-button-padding-x-lg` |
| `component.button.spacing.padding-y.sm` | `--component-button-spacing-padding-y-sm` | `py-button-padding-y-sm` |
| `component.button.spacing.padding-y.md` | `--component-button-spacing-padding-y-md` | `py-button-padding-y-md` |
| `component.button.spacing.padding-y.lg` | `--component-button-spacing-padding-y-lg` | `py-button-padding-y-lg` |
| `component.button.spacing.gap` | `--component-button-spacing-gap` | `gap-button-gap` |
| `component.button.icon-size.sm` | `--component-button-icon-size-sm` | `size-button-icon-size-sm` |
| `component.button.icon-size.md` | `--component-button-icon-size-md` | `size-button-icon-size-md` |
| `component.button.icon-size.lg` | `--component-button-icon-size-lg` | `size-button-icon-size-lg` |
| `component.button.font-size.sm` | `--component-button-font-size-sm` | `text-button-sm` |
| `component.button.font-size.md` | `--component-button-font-size-md` | `text-button-md` |
| `component.button.font-size.lg` | `--component-button-font-size-lg` | `text-button-lg` |
| `component.button.line-height.sm` | `--component-button-line-height-sm` | `text-button-sm` |
| `component.button.line-height.md` | `--component-button-line-height-md` | `text-button-md` |
| `component.button.line-height.lg` | `--component-button-line-height-lg` | `text-button-lg` |
| `component.button.font-weight.default` | `--component-button-font-weight-default` | `text-button-sm`, `text-button-md`, `text-button-lg` |
| `component.button.radius.default` | `--component-button-radius-default` | `rounded-button-radius` |
| `component.button.border-width.default` | `--component-button-border-width-default` | `border-width-button` |
| `component.button.border-width.focus` | `--component-button-border-width-focus` | `border-width-button-focus` |

### Input

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.input.background.neutral.default.rest` | `--component-input-background-neutral-default-rest` | `bg-input-background-neutral` |
| `component.input.background.neutral.default.disabled` | `--component-input-background-neutral-default-disabled` | `bg-input-background-neutral-disabled` |
| `component.input.text.neutral.default.rest` | `--component-input-text-neutral-default-rest` | `text-input-text-neutral` |
| `component.input.text.neutral.default.disabled` | `--component-input-text-neutral-default-disabled` | `text-input-text-neutral-disabled` |
| `component.input.icon.neutral.default.rest` | `--component-input-icon-neutral-default-rest` | `text-input-icon-neutral` |
| `component.input.border.neutral.default.rest` | `--component-input-border-neutral-default-rest` | `border-input-border-neutral` |
| `component.input.border.danger.default.rest` | `--component-input-border-danger-default-rest` | `border-input-border-danger` |
| `component.input.focus.primary.default.rest` | `--component-input-focus-primary-default-rest` | `focus-ring-input-primary`, `outline-input-focus-primary` |
| `component.input.focus.danger.default.rest` | `--component-input-focus-danger-default-rest` | `focus-ring-input-danger`, `outline-input-focus-danger` |
| `component.input.focus.neutral.default.rest` | `--component-input-focus-neutral-default-rest` | `outline-input-focus-neutral` |
| `component.input.placeholder.text.neutral.default.rest` | `--component-input-placeholder-text-neutral-default-rest` | `text-input-placeholder-text-neutral` |
| `component.input.label.text.neutral.default.rest` | `--component-input-label-text-neutral-default-rest` | `text-input-label-text-neutral` |
| `component.input.label.font-size.default` | `--component-input-label-font-size-default` | `text-input-label` |
| `component.input.label.line-height.default` | `--component-input-label-line-height-default` | `text-input-label` |
| `component.input.label.font-weight.default` | `--component-input-label-font-weight-default` | `text-input-label` |
| `component.input.required.text.danger.default.rest` | `--component-input-required-text-danger-default-rest` | `text-input-required-text-danger` |
| `component.input.required.spacing.margin-left` | `--component-input-required-spacing-margin-left` | `ml-input-required-margin-left` |
| `component.input.hint.text.neutral.default.rest` | `--component-input-hint-text-neutral-default-rest` | `text-input-hint-text-neutral` |
| `component.input.hint.font-size.default` | `--component-input-hint-font-size-default` | `text-input-hint` |
| `component.input.hint.line-height.default` | `--component-input-hint-line-height-default` | `text-input-hint` |
| `component.input.hint.font-weight.default` | `--component-input-hint-font-weight-default` | `text-input-hint` |
| `component.input.error.text.danger.default.rest` | `--component-input-error-text-danger-default-rest` | `text-input-error-text-danger` |
| `component.input.error.font-size.default` | `--component-input-error-font-size-default` | `text-input-error` |
| `component.input.error.line-height.default` | `--component-input-error-line-height-default` | `text-input-error` |
| `component.input.error.font-weight.default` | `--component-input-error-font-weight-default` | `text-input-error` |
| `component.input.spacing.padding-y.sm` | `--component-input-spacing-padding-y-sm` | `py-input-padding-y-sm` |
| `component.input.spacing.padding-y.md` | `--component-input-spacing-padding-y-md` | `py-input-padding-y-md` |
| `component.input.spacing.padding-y.lg` | `--component-input-spacing-padding-y-lg` | `py-input-padding-y-lg` |
| `component.input.spacing.padding-x` | `--component-input-spacing-padding-x` | `px-input-padding-x` |
| `component.input.spacing.icon-gap` | `--component-input-spacing-icon-gap` | `gap-input-icon-gap` |
| `component.input.spacing.gap` | `--component-input-spacing-gap` | `gap-input-gap` |
| `component.input.icon-size.default` | `--component-input-icon-size-default` | `size-input-icon-size` |
| `component.input.font-size.sm` | `--component-input-font-size-sm` | `text-input-sm` |
| `component.input.font-size.md` | `--component-input-font-size-md` | `text-input-md` |
| `component.input.font-size.lg` | `--component-input-font-size-lg` | `text-input-lg` |
| `component.input.line-height.sm` | `--component-input-line-height-sm` | `text-input-sm` |
| `component.input.line-height.md` | `--component-input-line-height-md` | `text-input-md` |
| `component.input.line-height.lg` | `--component-input-line-height-lg` | `text-input-lg` |
| `component.input.radius.default` | `--component-input-radius-default` | `rounded-input-radius` |
| `component.input.border-width.default` | `--component-input-border-width-default` | `border-width-input` |
| `component.input.border-width.focus` | `--component-input-border-width-focus` | `border-width-input-focus` |

### Card

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.card.background.outlined.default.rest` | `--component-card-background-outlined-default-rest` | `bg-card-background-outlined` |
| `component.card.background.elevated.default.rest` | `--component-card-background-elevated-default-rest` | `bg-card-background-elevated` |
| `component.card.background.filled.default.rest` | `--component-card-background-filled-default-rest` | `bg-card-background-filled` |
| `component.card.border.outlined.default.rest` | `--component-card-border-outlined-default-rest` | `border-card-border-outlined` |
| `component.card.shadow.elevated` | `--component-card-shadow-elevated` | `shadow-card-elevated` |
| `component.card.border-width.default` | `--component-card-border-width-default` | `border-width-card` |
| `component.card.radius.default` | `--component-card-radius-default` | `rounded-card-radius` |
| `component.card.spacing.padding.none` | `--component-card-spacing-padding-none` | `p-card-padding-none` |
| `component.card.spacing.padding.sm` | `--component-card-spacing-padding-sm` | `p-card-padding-sm` |
| `component.card.spacing.padding.md` | `--component-card-spacing-padding-md` | `p-card-padding-md` |
| `component.card.spacing.padding.lg` | `--component-card-spacing-padding-lg` | `p-card-padding-lg` |
| `component.card.header-icon.background.primary.default.rest` | `--component-card-header-icon-background-primary-default-rest` | `bg-card-header-icon-background-primary` |
| `component.card.header-icon.icon.primary.default.rest` | `--component-card-header-icon-icon-primary-default-rest` | `text-card-header-icon-icon-primary` |
| `component.card.header-icon.radius.default` | `--component-card-header-icon-radius-default` | `rounded-card-header-icon-radius` |
| `component.card.header-icon.icon-size.default` | `--component-card-header-icon-icon-size-default` | `size-card-header-icon-icon-size` |
| `component.card.header-icon.icon-size.container` | `--component-card-header-icon-icon-size-container` | `size-card-header-icon-icon-size-container` |
| `component.card.header.spacing.gap` | `--component-card-header-spacing-gap` | `gap-card-header-gap` |
| `component.card.heading.text.neutral.default.rest` | `--component-card-heading-text-neutral-default-rest` | `text-card-heading-text-neutral` |
| `component.card.heading.font-size.default` | `--component-card-heading-font-size-default` | `text-card-heading` |
| `component.card.heading.line-height.default` | `--component-card-heading-line-height-default` | `text-card-heading` |
| `component.card.heading.font-weight.default` | `--component-card-heading-font-weight-default` | `text-card-heading` |
| `component.card.description.text.neutral.default.rest` | `--component-card-description-text-neutral-default-rest` | `text-card-description-text-neutral` |
| `component.card.description.font-size.default` | `--component-card-description-font-size-default` | `text-card-description` |
| `component.card.description.line-height.default` | `--component-card-description-line-height-default` | `text-card-description` |
| `component.card.description.font-weight.default` | `--component-card-description-font-weight-default` | `text-card-description` |
| `component.card.description.spacing.margin-top` | `--component-card-description-spacing-margin-top` | `mt-card-description-margin-top` |
| `component.card.footer.spacing.margin-top` | `--component-card-footer-spacing-margin-top` | `mt-card-footer-margin-top` |
| `component.card.footer.spacing.gap` | `--component-card-footer-spacing-gap` | `gap-card-footer-gap` |

### Badge

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.badge.background.neutral.default.rest` | `--component-badge-background-neutral-default-rest` | `bg-badge-background-neutral` |
| `component.badge.background.info.default.rest` | `--component-badge-background-info-default-rest` | `bg-badge-background-info` |
| `component.badge.background.success.default.rest` | `--component-badge-background-success-default-rest` | `bg-badge-background-success` |
| `component.badge.background.warning.default.rest` | `--component-badge-background-warning-default-rest` | `bg-badge-background-warning` |
| `component.badge.background.error.default.rest` | `--component-badge-background-error-default-rest` | `bg-badge-background-error` |
| `component.badge.text.neutral.default.rest` | `--component-badge-text-neutral-default-rest` | `text-badge-text-neutral` |
| `component.badge.text.info.default.rest` | `--component-badge-text-info-default-rest` | `text-badge-text-info` |
| `component.badge.text.success.default.rest` | `--component-badge-text-success-default-rest` | `text-badge-text-success` |
| `component.badge.text.warning.default.rest` | `--component-badge-text-warning-default-rest` | `text-badge-text-warning` |
| `component.badge.text.error.default.rest` | `--component-badge-text-error-default-rest` | `text-badge-text-error` |
| `component.badge.icon.neutral.default.rest` | `--component-badge-icon-neutral-default-rest` | `text-badge-icon-neutral` |
| `component.badge.icon.info.default.rest` | `--component-badge-icon-info-default-rest` | `text-badge-icon-info` |
| `component.badge.icon.success.default.rest` | `--component-badge-icon-success-default-rest` | `text-badge-icon-success` |
| `component.badge.icon.warning.default.rest` | `--component-badge-icon-warning-default-rest` | `text-badge-icon-warning` |
| `component.badge.icon.error.default.rest` | `--component-badge-icon-error-default-rest` | `text-badge-icon-error` |
| `component.badge.border.neutral.default.rest` | `--component-badge-border-neutral-default-rest` | `border-badge-border-neutral` |
| `component.badge.border.info.default.rest` | `--component-badge-border-info-default-rest` | `border-badge-border-info` |
| `component.badge.border.success.default.rest` | `--component-badge-border-success-default-rest` | `border-badge-border-success` |
| `component.badge.border.warning.default.rest` | `--component-badge-border-warning-default-rest` | `border-badge-border-warning` |
| `component.badge.border.error.default.rest` | `--component-badge-border-error-default-rest` | `border-badge-border-error` |
| `component.badge.spacing.padding-x.sm` | `--component-badge-spacing-padding-x-sm` | `px-badge-padding-x-sm` |
| `component.badge.spacing.padding-x.md` | `--component-badge-spacing-padding-x-md` | `px-badge-padding-x-md` |
| `component.badge.spacing.padding-y.sm` | `--component-badge-spacing-padding-y-sm` | `py-badge-padding-y-sm` |
| `component.badge.spacing.padding-y.md` | `--component-badge-spacing-padding-y-md` | `py-badge-padding-y-md` |
| `component.badge.spacing.gap` | `--component-badge-spacing-gap` | `gap-badge-gap` |
| `component.badge.icon-size.sm` | `--component-badge-icon-size-sm` | `size-badge-icon-size-sm` |
| `component.badge.icon-size.md` | `--component-badge-icon-size-md` | `size-badge-icon-size-md` |
| `component.badge.font-size.sm` | `--component-badge-font-size-sm` | `text-badge-sm` |
| `component.badge.font-size.md` | `--component-badge-font-size-md` | `text-badge-md` |
| `component.badge.line-height.sm` | `--component-badge-line-height-sm` | `text-badge-sm` |
| `component.badge.line-height.md` | `--component-badge-line-height-md` | `text-badge-md` |
| `component.badge.font-weight.default` | `--component-badge-font-weight-default` | `text-badge-sm`, `text-badge-md` |
| `component.badge.radius.default` | `--component-badge-radius-default` | `rounded-badge-radius` |
| `component.badge.border-width.default` | `--component-badge-border-width-default` | `border-width-badge` |

### Textarea

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.textarea.background.neutral.default.rest` | `--component-textarea-background-neutral-default-rest` | `bg-textarea-background-neutral` |
| `component.textarea.background.neutral.default.disabled` | `--component-textarea-background-neutral-default-disabled` | `bg-textarea-background-neutral-disabled` |
| `component.textarea.text.neutral.default.rest` | `--component-textarea-text-neutral-default-rest` | `text-textarea-text-neutral` |
| `component.textarea.text.neutral.default.disabled` | `--component-textarea-text-neutral-default-disabled` | `text-textarea-text-neutral-disabled` |
| `component.textarea.border.neutral.default.rest` | `--component-textarea-border-neutral-default-rest` | `border-textarea-border-neutral` |
| `component.textarea.border.danger.default.rest` | `--component-textarea-border-danger-default-rest` | `border-textarea-border-danger` |
| `component.textarea.focus.primary.default.rest` | `--component-textarea-focus-primary-default-rest` | `focus-ring-textarea-primary`, `outline-textarea-focus-primary` |
| `component.textarea.focus.danger.default.rest` | `--component-textarea-focus-danger-default-rest` | `focus-ring-textarea-danger`, `outline-textarea-focus-danger` |
| `component.textarea.focus.neutral.default.rest` | `--component-textarea-focus-neutral-default-rest` | `outline-textarea-focus-neutral` |
| `component.textarea.placeholder.text.neutral.default.rest` | `--component-textarea-placeholder-text-neutral-default-rest` | `text-textarea-placeholder-text-neutral` |
| `component.textarea.label.text.neutral.default.rest` | `--component-textarea-label-text-neutral-default-rest` | `text-textarea-label-text-neutral` |
| `component.textarea.label.font-size.default` | `--component-textarea-label-font-size-default` | `text-textarea-label` |
| `component.textarea.label.line-height.default` | `--component-textarea-label-line-height-default` | `text-textarea-label` |
| `component.textarea.label.font-weight.default` | `--component-textarea-label-font-weight-default` | `text-textarea-label` |
| `component.textarea.required.text.danger.default.rest` | `--component-textarea-required-text-danger-default-rest` | `text-textarea-required-text-danger` |
| `component.textarea.required.spacing.margin-left` | `--component-textarea-required-spacing-margin-left` | `ml-textarea-required-margin-left` |
| `component.textarea.hint.text.neutral.default.rest` | `--component-textarea-hint-text-neutral-default-rest` | `text-textarea-hint-text-neutral` |
| `component.textarea.hint.font-size.default` | `--component-textarea-hint-font-size-default` | `text-textarea-hint` |
| `component.textarea.hint.line-height.default` | `--component-textarea-hint-line-height-default` | `text-textarea-hint` |
| `component.textarea.hint.font-weight.default` | `--component-textarea-hint-font-weight-default` | `text-textarea-hint` |
| `component.textarea.error.text.danger.default.rest` | `--component-textarea-error-text-danger-default-rest` | `text-textarea-error-text-danger` |
| `component.textarea.error.font-size.default` | `--component-textarea-error-font-size-default` | `text-textarea-error` |
| `component.textarea.error.line-height.default` | `--component-textarea-error-line-height-default` | `text-textarea-error` |
| `component.textarea.error.font-weight.default` | `--component-textarea-error-font-weight-default` | `text-textarea-error` |
| `component.textarea.spacing.padding-y.sm` | `--component-textarea-spacing-padding-y-sm` | `py-textarea-padding-y-sm` |
| `component.textarea.spacing.padding-y.md` | `--component-textarea-spacing-padding-y-md` | `py-textarea-padding-y-md` |
| `component.textarea.spacing.padding-y.lg` | `--component-textarea-spacing-padding-y-lg` | `py-textarea-padding-y-lg` |
| `component.textarea.spacing.padding-x` | `--component-textarea-spacing-padding-x` | `px-textarea-padding-x` |
| `component.textarea.spacing.gap` | `--component-textarea-spacing-gap` | `gap-textarea-gap` |
| `component.textarea.font-size.sm` | `--component-textarea-font-size-sm` | `text-textarea-sm` |
| `component.textarea.font-size.md` | `--component-textarea-font-size-md` | `text-textarea-md` |
| `component.textarea.font-size.lg` | `--component-textarea-font-size-lg` | `text-textarea-lg` |
| `component.textarea.line-height.sm` | `--component-textarea-line-height-sm` | `text-textarea-sm` |
| `component.textarea.line-height.md` | `--component-textarea-line-height-md` | `text-textarea-md` |
| `component.textarea.line-height.lg` | `--component-textarea-line-height-lg` | `text-textarea-lg` |
| `component.textarea.radius.default` | `--component-textarea-radius-default` | `rounded-textarea-radius` |
| `component.textarea.border-width.default` | `--component-textarea-border-width-default` | `border-width-textarea` |
| `component.textarea.border-width.focus` | `--component-textarea-border-width-focus` | `border-width-textarea-focus` |

### Dialog

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.dialog.background.neutral.default.rest` | `--component-dialog-background-neutral-default-rest` | `bg-dialog-background-neutral` |
| `component.dialog.text.neutral.default.rest` | `--component-dialog-text-neutral-default-rest` | `text-dialog-text-neutral` |
| `component.dialog.backdrop.background.neutral.default.rest` | `--component-dialog-backdrop-background-neutral-default-rest` | `bg-dialog-backdrop-background-neutral` |
| `component.dialog.heading.text.neutral.default.rest` | `--component-dialog-heading-text-neutral-default-rest` | `text-dialog-heading-text-neutral` |
| `component.dialog.heading.font-size.default` | `--component-dialog-heading-font-size-default` | `text-dialog-heading` |
| `component.dialog.heading.line-height.default` | `--component-dialog-heading-line-height-default` | `text-dialog-heading` |
| `component.dialog.heading.font-weight.default` | `--component-dialog-heading-font-weight-default` | `text-dialog-heading` |
| `component.dialog.description.text.neutral.default.rest` | `--component-dialog-description-text-neutral-default-rest` | `text-dialog-description-text-neutral` |
| `component.dialog.description.font-size.default` | `--component-dialog-description-font-size-default` | `text-dialog-description` |
| `component.dialog.description.line-height.default` | `--component-dialog-description-line-height-default` | `text-dialog-description` |
| `component.dialog.description.font-weight.default` | `--component-dialog-description-font-weight-default` | `text-dialog-description` |
| `component.dialog.description.spacing.margin-top` | `--component-dialog-description-spacing-margin-top` | `mt-dialog-description-margin-top` |
| `component.dialog.spacing.padding` | `--component-dialog-spacing-padding` | `p-dialog-padding` |
| `component.dialog.spacing.gap` | `--component-dialog-spacing-gap` | `gap-dialog-gap` |
| `component.dialog.header.spacing.gap` | `--component-dialog-header-spacing-gap` | `gap-dialog-header-gap` |
| `component.dialog.footer.spacing.gap` | `--component-dialog-footer-spacing-gap` | `gap-dialog-footer-gap` |
| `component.dialog.radius.default` | `--component-dialog-radius-default` | `rounded-dialog-radius` |
| `component.dialog.shadow.default` | `--component-dialog-shadow-default` | `shadow-dialog` |

### Toast

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.toast.background.neutral.default.rest` | `--component-toast-background-neutral-default-rest` | `bg-toast-background-neutral` |
| `component.toast.background.info.default.rest` | `--component-toast-background-info-default-rest` | `bg-toast-background-info` |
| `component.toast.background.success.default.rest` | `--component-toast-background-success-default-rest` | `bg-toast-background-success` |
| `component.toast.background.warning.default.rest` | `--component-toast-background-warning-default-rest` | `bg-toast-background-warning` |
| `component.toast.background.error.default.rest` | `--component-toast-background-error-default-rest` | `bg-toast-background-error` |
| `component.toast.border.neutral.default.rest` | `--component-toast-border-neutral-default-rest` | `border-toast-border-neutral` |
| `component.toast.border.info.default.rest` | `--component-toast-border-info-default-rest` | `border-toast-border-info` |
| `component.toast.border.success.default.rest` | `--component-toast-border-success-default-rest` | `border-toast-border-success` |
| `component.toast.border.warning.default.rest` | `--component-toast-border-warning-default-rest` | `border-toast-border-warning` |
| `component.toast.border.error.default.rest` | `--component-toast-border-error-default-rest` | `border-toast-border-error` |
| `component.toast.icon.neutral.default.rest` | `--component-toast-icon-neutral-default-rest` | `text-toast-icon-neutral` |
| `component.toast.icon.info.default.rest` | `--component-toast-icon-info-default-rest` | `text-toast-icon-info` |
| `component.toast.icon.success.default.rest` | `--component-toast-icon-success-default-rest` | `text-toast-icon-success` |
| `component.toast.icon.warning.default.rest` | `--component-toast-icon-warning-default-rest` | `text-toast-icon-warning` |
| `component.toast.icon.error.default.rest` | `--component-toast-icon-error-default-rest` | `text-toast-icon-error` |
| `component.toast.heading.text.neutral.default.rest` | `--component-toast-heading-text-neutral-default-rest` | `text-toast-heading-text-neutral` |
| `component.toast.heading.font-size.default` | `--component-toast-heading-font-size-default` | `text-toast-heading` |
| `component.toast.heading.line-height.default` | `--component-toast-heading-line-height-default` | `text-toast-heading` |
| `component.toast.heading.font-weight.default` | `--component-toast-heading-font-weight-default` | `text-toast-heading` |
| `component.toast.message.text.neutral.default.rest` | `--component-toast-message-text-neutral-default-rest` | `text-toast-message-text-neutral` |
| `component.toast.message.font-size.default` | `--component-toast-message-font-size-default` | `text-toast-message` |
| `component.toast.message.line-height.default` | `--component-toast-message-line-height-default` | `text-toast-message` |
| `component.toast.message.font-weight.default` | `--component-toast-message-font-weight-default` | `text-toast-message` |
| `component.toast.message.spacing.margin-top` | `--component-toast-message-spacing-margin-top` | `mt-toast-message-margin-top` |
| `component.toast.spacing.padding` | `--component-toast-spacing-padding` | `p-toast-padding` |
| `component.toast.spacing.gap` | `--component-toast-spacing-gap` | `gap-toast-gap` |
| `component.toast.icon-size.default` | `--component-toast-icon-size-default` | `size-toast-icon-size` |
| `component.toast.radius.default` | `--component-toast-radius-default` | `rounded-toast-radius` |
| `component.toast.border-width.default` | `--component-toast-border-width-default` | `border-width-toast` |
| `component.toast.shadow.default` | `--component-toast-shadow-default` | `shadow-toast` |

### Switch

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.switch.track.background.neutral.default.rest` | `--component-switch-track-background-neutral-default-rest` | `bg-switch-track-background-neutral` |
| `component.switch.track.background.neutral.default.hover` | `--component-switch-track-background-neutral-default-hover` | `bg-switch-track-background-neutral-hover` |
| `component.switch.track.background.neutral.default.disabled` | `--component-switch-track-background-neutral-default-disabled` | `bg-switch-track-background-neutral-disabled` |
| `component.switch.track.background.primary.default.rest` | `--component-switch-track-background-primary-default-rest` | `bg-switch-track-background-primary` |
| `component.switch.track.background.primary.default.hover` | `--component-switch-track-background-primary-default-hover` | `bg-switch-track-background-primary-hover` |
| `component.switch.track.border.neutral.default.rest` | `--component-switch-track-border-neutral-default-rest` | `border-switch-track-border-neutral` |
| `component.switch.track.border.neutral.default.disabled` | `--component-switch-track-border-neutral-default-disabled` | `border-switch-track-border-neutral-disabled` |
| `component.switch.track.border.primary.default.rest` | `--component-switch-track-border-primary-default-rest` | `border-switch-track-border-primary` |
| `component.switch.track.spacing.width` | `--component-switch-track-spacing-width` | `w-switch-track-width` |
| `component.switch.track.spacing.height` | `--component-switch-track-spacing-height` | `h-switch-track-height` |
| `component.switch.track.radius.default` | `--component-switch-track-radius-default` | `rounded-switch-track-radius` |
| `component.switch.track.border-width.default` | `--component-switch-track-border-width-default` | `border-width-switch-track` |
| `component.switch.thumb.background.neutral.default.rest` | `--component-switch-thumb-background-neutral-default-rest` | `bg-switch-thumb-background-neutral` |
| `component.switch.thumb.background.neutral.default.disabled` | `--component-switch-thumb-background-neutral-default-disabled` | `bg-switch-thumb-background-neutral-disabled` |
| `component.switch.thumb.background.primary.default.rest` | `--component-switch-thumb-background-primary-default-rest` | `bg-switch-thumb-background-primary` |
| `component.switch.thumb.spacing.size` | `--component-switch-thumb-spacing-size` | `size-switch-thumb-size` |
| `component.switch.thumb.spacing.inset` | `--component-switch-thumb-spacing-inset` | `inset-switch-thumb-inset` |
| `component.switch.thumb.spacing.travel` | `--component-switch-thumb-spacing-travel` | `translate-x-switch-thumb-travel` |
| `component.switch.thumb.radius.default` | `--component-switch-thumb-radius-default` | `rounded-switch-thumb-radius` |
| `component.switch.label.text.neutral.default.rest` | `--component-switch-label-text-neutral-default-rest` | `text-switch-label-text-neutral` |
| `component.switch.label.text.neutral.default.disabled` | `--component-switch-label-text-neutral-default-disabled` | `text-switch-label-text-neutral-disabled` |
| `component.switch.label.font-size.default` | `--component-switch-label-font-size-default` | `text-switch-label` |
| `component.switch.label.line-height.default` | `--component-switch-label-line-height-default` | `text-switch-label` |
| `component.switch.label.font-weight.default` | `--component-switch-label-font-weight-default` | `text-switch-label` |
| `component.switch.focus.primary.default.rest` | `--component-switch-focus-primary-default-rest` | `focus-ring-switch-primary`, `outline-switch-focus-primary` |
| `component.switch.focus.neutral.default.rest` | `--component-switch-focus-neutral-default-rest` | `outline-switch-focus-neutral` |
| `component.switch.spacing.gap` | `--component-switch-spacing-gap` | `gap-switch-gap` |
| `component.switch.spacing.padding-y` | `--component-switch-spacing-padding-y` | `py-switch-padding-y` |
| `component.switch.border-width.focus` | `--component-switch-border-width-focus` | `border-width-switch-focus` |

### Page-header

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.page-header.border.neutral.default.rest` | `--component-page-header-border-neutral-default-rest` | `border-page-header-border-neutral` |
| `component.page-header.border-width.default` | `--component-page-header-border-width-default` | `border-width-page-header` |
| `component.page-header.spacing.gap` | `--component-page-header-spacing-gap` | `gap-page-header-gap` |
| `component.page-header.spacing.padding-x` | `--component-page-header-spacing-padding-x` | `px-page-header-padding-x` |
| `component.page-header.spacing.padding-y` | `--component-page-header-spacing-padding-y` | `py-page-header-padding-y` |
| `component.page-header.heading.font-size.default` | `--component-page-header-heading-font-size-default` | `text-page-header-heading` |
| `component.page-header.heading.font-weight.default` | `--component-page-header-heading-font-weight-default` | `text-page-header-heading` |
| `component.page-header.heading.line-height.default` | `--component-page-header-heading-line-height-default` | `text-page-header-heading` |
| `component.page-header.heading.text.neutral.default.rest` | `--component-page-header-heading-text-neutral-default-rest` | `text-page-header-heading-text-neutral` |
| `component.page-header.description.font-size.default` | `--component-page-header-description-font-size-default` | `text-page-header-description` |
| `component.page-header.description.font-weight.default` | `--component-page-header-description-font-weight-default` | `text-page-header-description` |
| `component.page-header.description.line-height.default` | `--component-page-header-description-line-height-default` | `text-page-header-description` |
| `component.page-header.description.text.neutral.default.rest` | `--component-page-header-description-text-neutral-default-rest` | `text-page-header-description-text-neutral` |
| `component.page-header.icon-box.background.primary.default.rest` | `--component-page-header-icon-box-background-primary-default-rest` | `bg-page-header-icon-box-background-primary` |
| `component.page-header.icon-box.icon.primary.default.rest` | `--component-page-header-icon-box-icon-primary-default-rest` | `text-page-header-icon-box-icon-primary` |
| `component.page-header.icon-box.icon-size.container` | `--component-page-header-icon-box-icon-size-container` | `size-page-header-icon-box-icon-size-container` |
| `component.page-header.icon-box.icon-size.default` | `--component-page-header-icon-box-icon-size-default` | `size-page-header-icon-box-icon-size` |
| `component.page-header.icon-box.radius.default` | `--component-page-header-icon-box-radius-default` | `rounded-page-header-icon-box-radius` |

### Empty-state

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.empty-state.spacing.padding` | `--component-empty-state-spacing-padding` | `p-empty-state-padding` |
| `component.empty-state.spacing.gap` | `--component-empty-state-spacing-gap` | `gap-empty-state-gap` |
| `component.empty-state.heading.font-size.default` | `--component-empty-state-heading-font-size-default` | `text-empty-state-heading` |
| `component.empty-state.heading.font-weight.default` | `--component-empty-state-heading-font-weight-default` | `text-empty-state-heading` |
| `component.empty-state.heading.line-height.default` | `--component-empty-state-heading-line-height-default` | `text-empty-state-heading` |
| `component.empty-state.heading.text.neutral.default.rest` | `--component-empty-state-heading-text-neutral-default-rest` | `text-empty-state-heading-text-neutral` |
| `component.empty-state.heading.spacing.margin-top` | `--component-empty-state-heading-spacing-margin-top` | `mt-empty-state-heading-margin-top` |
| `component.empty-state.description.font-size.default` | `--component-empty-state-description-font-size-default` | `text-empty-state-description` |
| `component.empty-state.description.font-weight.default` | `--component-empty-state-description-font-weight-default` | `text-empty-state-description` |
| `component.empty-state.description.line-height.default` | `--component-empty-state-description-line-height-default` | `text-empty-state-description` |
| `component.empty-state.description.text.neutral.default.rest` | `--component-empty-state-description-text-neutral-default-rest` | `text-empty-state-description-text-neutral` |
| `component.empty-state.footer.spacing.gap` | `--component-empty-state-footer-spacing-gap` | `gap-empty-state-footer-gap` |
| `component.empty-state.footer.spacing.margin-top` | `--component-empty-state-footer-spacing-margin-top` | `mt-empty-state-footer-margin-top` |
| `component.empty-state.icon-box.background.primary.default.rest` | `--component-empty-state-icon-box-background-primary-default-rest` | `bg-empty-state-icon-box-background-primary` |
| `component.empty-state.icon-box.icon.primary.default.rest` | `--component-empty-state-icon-box-icon-primary-default-rest` | `text-empty-state-icon-box-icon-primary` |
| `component.empty-state.icon-box.icon-size.container` | `--component-empty-state-icon-box-icon-size-container` | `size-empty-state-icon-box-icon-size-container` |
| `component.empty-state.icon-box.icon-size.default` | `--component-empty-state-icon-box-icon-size-default` | `size-empty-state-icon-box-icon-size` |
| `component.empty-state.icon-box.radius.default` | `--component-empty-state-icon-box-radius-default` | `rounded-empty-state-icon-box-radius` |

### Conversation

| Token | Variable CSS | Clase de Tailwind |
|---|---|---|
| `component.conversation.background.neutral.subtle.rest` | `--component-conversation-background-neutral-subtle-rest` | `bg-conversation-background-neutral-subtle` |
| `component.conversation.spacing.padding` | `--component-conversation-spacing-padding` | `p-conversation-padding` |
| `component.conversation.spacing.gap` | `--component-conversation-spacing-gap` | `gap-conversation-gap` |
| `component.conversation.focus.primary.default.rest` | `--component-conversation-focus-primary-default-rest` | `focus-ring-conversation-primary`, `outline-conversation-focus-primary` |
| `component.conversation.focus.neutral.default.rest` | `--component-conversation-focus-neutral-default-rest` | `outline-conversation-focus-neutral` |
| `component.conversation.border-width.focus` | `--component-conversation-border-width-focus` | `border-width-conversation-focus` |
| `component.conversation.message.background.primary.default.rest` | `--component-conversation-message-background-primary-default-rest` | `bg-conversation-message-background-primary` |
| `component.conversation.message.background.neutral.default.rest` | `--component-conversation-message-background-neutral-default-rest` | `bg-conversation-message-background-neutral` |
| `component.conversation.message.text.primary.inverse.rest` | `--component-conversation-message-text-primary-inverse-rest` | `text-conversation-message-text-primary-inverse` |
| `component.conversation.message.text.neutral.default.rest` | `--component-conversation-message-text-neutral-default-rest` | `text-conversation-message-text-neutral` |
| `component.conversation.message.text.neutral.subtle.rest` | `--component-conversation-message-text-neutral-subtle-rest` | `text-conversation-message-text-neutral-subtle` |
| `component.conversation.message.border.neutral.default.rest` | `--component-conversation-message-border-neutral-default-rest` | `border-conversation-message-border-neutral` |
| `component.conversation.message.border-width.default` | `--component-conversation-message-border-width-default` | `border-width-conversation-message` |
| `component.conversation.message.radius.default` | `--component-conversation-message-radius-default` | `rounded-conversation-message-radius` |
| `component.conversation.message.radius.corner` | `--component-conversation-message-radius-corner` | `rounded-conversation-message-radius-corner` |
| `component.conversation.message.spacing.padding-x` | `--component-conversation-message-spacing-padding-x` | `px-conversation-message-padding-x` |
| `component.conversation.message.spacing.padding-y` | `--component-conversation-message-spacing-padding-y` | `py-conversation-message-padding-y` |
| `component.conversation.content.font-size.default` | `--component-conversation-content-font-size-default` | `text-conversation-content` |
| `component.conversation.content.font-weight.default` | `--component-conversation-content-font-weight-default` | `text-conversation-content` |
| `component.conversation.content.line-height.default` | `--component-conversation-content-line-height-default` | `text-conversation-content` |
| `component.conversation.timestamp.font-size.default` | `--component-conversation-timestamp-font-size-default` | `text-conversation-timestamp` |
| `component.conversation.timestamp.font-weight.default` | `--component-conversation-timestamp-font-weight-default` | `text-conversation-timestamp` |
| `component.conversation.timestamp.line-height.default` | `--component-conversation-timestamp-line-height-default` | `text-conversation-timestamp` |
| `component.conversation.timestamp.spacing.margin-top` | `--component-conversation-timestamp-spacing-margin-top` | `mt-conversation-timestamp-margin-top` |
| `component.conversation.composer.background.neutral.default.rest` | `--component-conversation-composer-background-neutral-default-rest` | `bg-conversation-composer-background-neutral` |
| `component.conversation.composer.border.neutral.default.rest` | `--component-conversation-composer-border-neutral-default-rest` | `border-conversation-composer-border-neutral` |
| `component.conversation.composer.border-width.default` | `--component-conversation-composer-border-width-default` | `border-width-conversation-composer` |
| `component.conversation.composer.spacing.padding` | `--component-conversation-composer-spacing-padding` | `p-conversation-composer-padding` |
| `component.conversation.composer.spacing.gap` | `--component-conversation-composer-spacing-gap` | `gap-conversation-composer-gap` |
