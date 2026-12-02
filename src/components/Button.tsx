import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'error'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonBaseProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Aspecto del botón: `primary` es la acción principal; `error`, una acción que borra algo (docs/prop-map.md). */
  variant?: ButtonVariant
  /** Tamaño del botón. */
  size?: ButtonSize
  /** Icono delante del texto. Es decorativo: el lector de pantalla no lo lee. */
  iconStart?: ReactNode
  /** Icono detrás del texto. Es decorativo: el lector de pantalla no lo lee. */
  iconEnd?: ReactNode
  /** Ocupa todo el ancho disponible. */
  fullWidth?: boolean
}

/**
 * Nombre accesible (docs/accesibilidad.md, regla 3): un botón tiene texto visible o,
 * si es solo un icono, un `aria-label` que diga lo que hace. TypeScript da error si
 * falta los dos.
 */
export type ButtonProps = ButtonBaseProps &
  (
    | {
        /** Texto del botón. Es también su nombre para el lector de pantalla. */
        children: ReactNode
      }
    | {
        children?: never
        /** Obligatorio si el botón no tiene texto: dice lo que hace, como «Borrar nota». */
        'aria-label': string
      }
  )

// Todas las clases de color, espaciado, radio, borde y tipografía salen de los tokens
// de componente de Button (tokens/tokens.json → component.button). La lista completa
// de token → clase está en docs/tokens.md.
const base =
  'inline-flex items-center justify-center gap-button-gap rounded-button-radius border-width-button text-center transition-colors ' +
  // Anillo de foco doble (docs/accesibilidad.md, regla 2): solo al llegar con el teclado.
  'focus-visible:focus-ring-button-primary ' +
  'disabled:cursor-not-allowed'

const variants: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-button-background-primary text-button-text-primary [&_svg]:text-button-icon-primary ' +
    'enabled:hover:bg-button-background-primary-hover enabled:active:bg-button-background-primary-active ' +
    'disabled:bg-button-background-primary-disabled disabled:text-button-text-primary-disabled disabled:[&_svg]:text-button-icon-primary-disabled',
  secondary:
    'border-button-border-secondary bg-button-background-secondary text-button-text-secondary [&_svg]:text-button-icon-secondary ' +
    'enabled:hover:bg-button-background-secondary-hover enabled:active:bg-button-background-secondary-active ' +
    'disabled:border-button-border-secondary-disabled disabled:bg-button-background-secondary-disabled disabled:text-button-text-secondary-disabled disabled:[&_svg]:text-button-icon-secondary-disabled',
  ghost:
    'border-transparent text-button-text-ghost [&_svg]:text-button-icon-ghost ' +
    'enabled:hover:bg-button-background-ghost-hover enabled:active:bg-button-background-ghost-active ' +
    'disabled:text-button-text-ghost-disabled disabled:[&_svg]:text-button-icon-ghost-disabled',
  error:
    'border-transparent bg-button-background-error text-button-text-error [&_svg]:text-button-icon-error ' +
    'enabled:hover:bg-button-background-error-hover enabled:active:bg-button-background-error-active ' +
    'disabled:bg-button-background-error-disabled disabled:text-button-text-error-disabled disabled:[&_svg]:text-button-icon-error-disabled',
}

// El alto sale del relleno vertical, la altura de línea y el borde: 46, 50 y 62 px.
const sizes: Record<ButtonSize, string> = {
  sm: 'py-button-padding-y-sm text-button-sm [&_svg]:size-button-icon-size-sm',
  md: 'py-button-padding-y-md text-button-md [&_svg]:size-button-icon-size-md',
  lg: 'py-button-padding-y-lg text-button-lg [&_svg]:size-button-icon-size-lg',
}

// Relleno de los lados: el normal si hay texto; si el botón solo tiene un icono, el
// mismo que arriba y abajo, para que sea redondo.
const paddingX: Record<ButtonSize, string> = {
  sm: 'px-button-padding-x-sm',
  md: 'px-button-padding-x-md',
  lg: 'px-button-padding-x-lg',
}
const iconOnlyPaddingX: Record<ButtonSize, string> = {
  sm: 'px-button-padding-y-sm',
  md: 'px-button-padding-y-md',
  lg: 'px-button-padding-y-lg',
}

export function Button({
  variant = 'primary',
  size = 'md',
  iconStart,
  iconEnd,
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  // Un botón con solo un icono es redondo: el relleno de los lados es igual que el de arriba.
  const iconOnly = children === undefined || children === null
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${sizes[size]} ${iconOnly ? iconOnlyPaddingX[size] : paddingX[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {/* Los iconos son decorativos: el nombre sale del texto o del aria-label. Si el botón
          solo tiene un icono, su caja es un cuadrado del alto de una línea de texto (h-lh), para que el botón
          mida lo mismo que uno con texto: nunca menos de 44 px. */}
      {iconStart && (
        <span aria-hidden="true" className={iconOnly ? 'flex aspect-square h-lh items-center justify-center' : 'contents'}>
          {iconStart}
        </span>
      )}
      {children}
      {iconEnd && <span aria-hidden="true" className="contents">{iconEnd}</span>}
    </button>
  )
}
