import type { HTMLAttributes, ReactNode } from 'react'

export interface PageHeaderProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Título de la pantalla. Siempre es el `h1`: solo hay una PageHeader por pantalla. */
  heading: ReactNode
  /** Frase corta debajo del título, que explica para qué sirve la pantalla. */
  description?: ReactNode
  /** Icono delante del título, en una caja de color. Es decorativo: el lector de pantalla no lo lee. */
  iconStart?: ReactNode
  /** Hueco a la derecha para una sola pieza, como un Badge o un Button pequeño: ghost, o error si borra algo. */
  action?: ReactNode
}

// Todas las clases de color, espaciado, radio, borde y tipografía salen de los tokens de
// componente de PageHeader (tokens/tokens.json → component.page-header). La línea de abajo
// usa el grosor de su token y quita el borde de los otros tres lados.
export function PageHeader({
  heading,
  description,
  iconStart,
  action,
  className = '',
  ...rest
}: PageHeaderProps) {
  return (
    <header
      className={`flex shrink-0 flex-wrap items-center gap-page-header-gap border-width-page-header border-x-0 border-t-0 border-page-header-border-neutral px-page-header-padding-x py-page-header-padding-y ${className}`}
      {...rest}
    >
      {iconStart && (
        <span
          aria-hidden="true"
          className="flex size-page-header-icon-box-icon-size-container shrink-0 items-center justify-center rounded-page-header-icon-box-radius bg-page-header-icon-box-background-primary text-page-header-icon-box-icon-primary [&_svg]:size-page-header-icon-box-icon-size"
        >
          {iconStart}
        </span>
      )}
      {/* basis-24: el texto necesita al menos 6rem antes de que action baje de línea. */}
      <div className="min-w-0 flex-1 basis-24 hyphens-auto">
        <h1 className="text-page-header-heading wrap-anywhere text-page-header-heading-text-neutral">{heading}</h1>
        {description && (
          <p className="text-page-header-description wrap-anywhere text-page-header-description-text-neutral">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
