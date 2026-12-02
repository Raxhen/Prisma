import { useEffect, useRef, useState } from 'react'
import type { ComponentType, HTMLAttributes, ReactNode } from 'react'
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBell,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react'
import { Button } from '@/components'

type ToastVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error'

export interface ToastProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Texto del aviso. Es obligatorio: el color y el icono solos no dicen nada. */
  children: ReactNode
  /** Encabezado corto, encima del texto. */
  heading?: ReactNode
  /** Color e icono según el significado. */
  variant?: ToastVariant
  /**
   * Lo que pasa al cerrarse, con el botón de cerrar o solo, al acabar `duration`. Si se
   * pone, sale el botón de cerrar. Quien usa el aviso lo quita de la pantalla.
   */
  onClose?: () => void
  /**
   * Milisegundos hasta que se cierra solo. `null` para que no se cierre solo. Si no se
   * pone, son 5000, menos en los errores, que no se cierran solos.
   */
  duration?: number | null
}

// Todas las clases de color, espaciado, radio, borde, tipografía y sombra salen de los
// tokens de componente de Toast (tokens/tokens.json → component.toast). La lista completa
// de token → clase está en docs/tokens.md. El ancho (w-full, max-w-sm) es de colocación.
const variants: Record<ToastVariant, { className: string; Icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }> }> = {
  neutral: { className: 'bg-toast-background-neutral border-toast-border-neutral [&_svg]:text-toast-icon-neutral', Icon: IconBell },
  info: { className: 'bg-toast-background-info border-toast-border-info [&_svg]:text-toast-icon-info', Icon: IconInfoCircle },
  success: { className: 'bg-toast-background-success border-toast-border-success [&_svg]:text-toast-icon-success', Icon: IconCircleCheck },
  warning: { className: 'bg-toast-background-warning border-toast-border-warning [&_svg]:text-toast-icon-warning', Icon: IconAlertTriangle },
  error: { className: 'bg-toast-background-error border-toast-border-error [&_svg]:text-toast-icon-error', Icon: IconAlertCircle },
}

export function Toast({
  children,
  heading,
  variant = 'neutral',
  onClose,
  duration,
  className = '',
  ...rest
}: ToastProps) {
  const { className: variantClass, Icon } = variants[variant]
  const wait = duration === undefined ? (variant === 'error' ? null : 5000) : duration
  // Tiempo suficiente: la cuenta atrás se para mientras el ratón o el foco están encima.
  const [paused, setPaused] = useState(false)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])
  useEffect(() => {
    if (wait === null || paused || !closeRef.current) return
    const timer = setTimeout(() => closeRef.current?.(), wait)
    return () => clearTimeout(timer)
  }, [wait, paused])

  // Los avisos y los errores se leen enseguida (alert); el resto, cuando el lector termina (status).
  const urgent = variant === 'warning' || variant === 'error'

  return (
    <div
      {...rest}
      role={urgent ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={
        `flex w-full max-w-sm items-start gap-toast-gap rounded-toast-radius border-width-toast p-toast-padding shadow-toast ` +
        `${variantClass} ${className}`
      }
    >
      <Icon aria-hidden className="size-toast-icon-size shrink-0" />
      <div className="min-w-0 flex-1">
        {heading && <p className="text-toast-heading text-toast-heading-text-neutral">{heading}</p>}
        <p className={`text-toast-message text-toast-message-text-neutral ${heading ? 'mt-toast-message-margin-top' : ''}`}>
          {children}
        </p>
      </div>
      {onClose && (
        <Button variant="ghost" size="sm" aria-label="Cerrar" iconStart={<IconX />} onClick={onClose} />
      )}
    </div>
  )
}
