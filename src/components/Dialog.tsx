import { useEffect, useId, useRef } from 'react'
import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import { Button } from '@/components'

export interface DialogProps
  extends Omit<HTMLAttributes<HTMLDialogElement>, 'children'> {
  /** Si el diálogo está abierto. */
  open: boolean
  /**
   * Lo que pasa al cerrar: con el botón de cerrar, con Esc o con un clic fuera del
   * diálogo. Tiene que poner `open` en `false`.
   */
  onClose: () => void
  /** Encabezado del diálogo. Es también su nombre para el lector de pantalla. */
  heading: ReactNode
  /** Texto corto debajo del encabezado. El lector lo lee al abrir el diálogo. */
  description?: ReactNode
  /** Contenido del diálogo, entre la cabecera y el pie. */
  children?: ReactNode
  /** Botones del pie, alineados a la derecha. La acción principal va la última. */
  footer?: ReactNode
}

// Todas las clases de color, espaciado, radio, tipografía y sombra salen de los tokens
// de componente de Dialog (tokens/tokens.json → component.dialog). La lista completa de
// token → clase está en docs/tokens.md. El ancho (w-lg) es de colocación.
export function Dialog({
  open,
  onClose,
  heading,
  description,
  children,
  footer,
  className = '',
  ...rest
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const descriptionId = useId()

  // <dialog> nativo abierto con showModal(): el navegador lleva el foco dentro, no deja
  // salir de él con Tab, cierra con Esc y devuelve el foco a donde estaba al cerrar.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Un clic fuera del diálogo (en la capa de detrás) también lo cierra.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const outside =
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    if (outside && event.target === event.currentTarget) onClose()
  }

  // Esc cierra el diálogo. El navegador ya lo hace con una pulsación de verdad; lo hacemos
  // también aquí para que funcione igual con cualquier tecla Esc, y para que onClose se
  // llame una sola vez (desde el evento close).
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    ref.current?.close()
  }

  return (
    <dialog
      {...rest}
      ref={ref}
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={
        `w-lg flex-col gap-dialog-gap rounded-dialog-radius bg-dialog-background-neutral p-dialog-padding ` +
        `text-dialog-text-neutral shadow-dialog open:flex backdrop:bg-dialog-backdrop-background-neutral ${className}`
      }
    >
      <div className="flex items-start gap-dialog-header-gap">
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="text-dialog-heading text-dialog-heading-text-neutral">
            {heading}
          </h2>
          {description && (
            <p
              id={descriptionId}
              className="mt-dialog-description-margin-top text-dialog-description text-dialog-description-text-neutral"
            >
              {description}
            </p>
          )}
        </div>
        <Button variant="ghost" size="sm" aria-label="Cerrar" iconStart={<IconX />} onClick={onClose} />
      </div>

      {children && <div>{children}</div>}

      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-dialog-footer-gap">{footer}</div>
      )}
    </dialog>
  )
}
