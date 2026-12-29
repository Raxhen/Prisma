import type { HTMLAttributes, ReactNode } from 'react'

export interface EmptyStateProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Título que dice qué pasa, como «Todavía no hay mensajes». */
  heading: ReactNode
  /**
   * Nivel del título: 2 para `h2`, 3 para `h3`… Elige el que toque para que los encabezados
   * de la pantalla vayan en orden (docs/accesibilidad.md, regla 4). El tamaño no cambia.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Frase debajo del título que dice qué se puede hacer. */
  description?: ReactNode
  /** Icono encima del título, en una caja de color. Es decorativo: el lector de pantalla no lo lee. */
  iconStart?: ReactNode
  /** Los botones para empezar, uno debajo de otro. */
  footer?: ReactNode
}

// Todas las clases de color, espaciado, radio y tipografía salen de los tokens de componente
// de EmptyState (tokens/tokens.json → component.empty-state). max-w-md es de colocación:
// Prisma no tiene tokens de ancho.
export function EmptyState({
  heading,
  headingLevel = 2,
  description,
  iconStart,
  footer,
  className = '',
  ...rest
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <div className={`mx-auto flex w-full max-w-md flex-col items-center p-empty-state-padding text-center ${className}`} {...rest}>
      {iconStart && (
        <span
          aria-hidden="true"
          className="flex size-empty-state-icon-box-icon-size-container items-center justify-center rounded-empty-state-icon-box-radius bg-empty-state-icon-box-background-primary text-empty-state-icon-box-icon-primary [&_svg]:size-empty-state-icon-box-icon-size"
        >
          {iconStart}
        </span>
      )}
      <div className={`flex flex-col gap-empty-state-gap ${iconStart ? 'mt-empty-state-heading-margin-top' : ''}`}>
        <Heading className="text-empty-state-heading wrap-anywhere text-empty-state-heading-text-neutral">{heading}</Heading>
        {description && (
          <p className="text-empty-state-description wrap-anywhere text-empty-state-description-text-neutral">{description}</p>
        )}
      </div>
      {footer && <div className="mt-empty-state-footer-margin-top flex w-full flex-col gap-empty-state-footer-gap">{footer}</div>}
    </div>
  )
}
