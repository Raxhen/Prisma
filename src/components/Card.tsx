import type { HTMLAttributes, ReactNode } from 'react'

type CardVariant = 'outlined' | 'elevated' | 'filled'
type CardSize = 'none' | 'sm' | 'md' | 'lg'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Aspecto de la tarjeta: con borde, con sombra o con fondo de color. */
  variant?: CardVariant
  /** Talla de la tarjeta: su espacio interior, de `none` (sin espacio) a `lg`. */
  size?: CardSize
}

// Todas las clases de color, espaciado, radio, borde, tipografía y sombra salen de los
// tokens de componente de Card (tokens/tokens.json → component.card). La lista completa
// de token → clase está en docs/tokens.md.
const variants: Record<CardVariant, string> = {
  outlined: 'border-width-card border-card-border-outlined bg-card-background-outlined',
  elevated: 'bg-card-background-elevated shadow-card-elevated',
  filled: 'bg-card-background-filled',
}

const sizes: Record<CardSize, string> = {
  none: 'p-card-padding-none',
  sm: 'p-card-padding-sm',
  md: 'p-card-padding-md',
  lg: 'p-card-padding-lg',
}

export function Card({
  variant = 'outlined',
  size = 'md',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`min-w-0 rounded-card-radius ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export interface CardHeaderProps
  extends HTMLAttributes<HTMLDivElement> {
  /**
   * Encabezado de la tarjeta, el texto visible del título. No se llama `title` porque
   * `title` es un atributo de HTML con otro significado (docs/prop-map.md).
   */
  heading: ReactNode
  /** Texto corto debajo del título. */
  description?: ReactNode
  /** Icono delante del encabezado. Es decorativo: el lector de pantalla no lo lee. */
  iconStart?: ReactNode
  /** Contenido a la derecha del encabezado, por ejemplo un Badge. */
  action?: ReactNode
  /**
   * Nivel del encabezado: 2 para `h2`, 3 para `h3`… Elige el que toque para que los
   * encabezados de la pantalla vayan en orden (docs/accesibilidad.md, regla 4): por
   * ejemplo, 2 si la tarjeta va justo debajo del `h1`. El tamaño de la letra no cambia.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

export function CardHeader({
  heading,
  description,
  iconStart,
  action,
  headingLevel = 3,
  className = '',
  ...rest
}: CardHeaderProps) {
  const Heading = `h${headingLevel}` as const
  return (
    // flex-wrap: si no hay sitio, la etiqueta de la derecha (action) baja a otra línea
    // en vez de montarse sobre el encabezado.
    <div className={`flex flex-wrap items-start gap-card-header-gap ${className}`} {...rest}>
      {iconStart && (
        <span aria-hidden="true" className="flex size-card-header-icon-icon-size-container shrink-0 items-center justify-center rounded-card-header-icon-radius bg-card-header-icon-background-primary text-card-header-icon-icon-primary [&_svg]:size-card-header-icon-icon-size">
          {iconStart}
        </span>
      )}
      {/* basis-24: el texto necesita al menos 6rem; hyphens-auto y wrap-anywhere: las palabras
          largas se parten (con guion si se puede) en vez de salirse de la tarjeta. */}
      <div className="min-w-0 flex-1 basis-24 hyphens-auto">
        <Heading className="text-card-heading wrap-anywhere text-card-heading-text-neutral">
          {heading}
        </Heading>
        {description && (
          <p className="mt-card-description-margin-top text-card-description wrap-anywhere text-card-description-text-neutral">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Props de CardFooter: las de un <div>. */
export type CardFooterProps = HTMLAttributes<HTMLDivElement>

export function CardFooter({
  className = '',
  children,
  ...rest
}: CardFooterProps) {
  return (
    <div
      className={`mt-card-footer-margin-top flex flex-wrap items-center justify-end gap-card-footer-gap ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
