import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

export interface SwitchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'size'> {
  /**
   * Texto que dice qué opción se activa, al lado del interruptor. Es obligatorio y siempre
   * visible: es el nombre del interruptor para el lector de pantalla (docs/accesibilidad.md,
   * regla 3). Al pulsarlo también cambia el interruptor.
   */
  label: string
  /** Si el interruptor está activado. Igual que el atributo `checked` de HTML. */
  checked?: boolean
}

// Todas las clases de color, tamaño, radio, borde y tipografía salen de los tokens
// de componente de Switch (tokens/tokens.json → component.switch). La lista completa de
// token → clase está en docs/tokens.md.
// Partes (contracts/switch.json, anatomy): root = <label>, track = <input role="switch">,
// thumb = el círculo que se mueve, y label = el texto.
const track =
  'peer appearance-none w-switch-track-width h-switch-track-height rounded-switch-track-radius border-width-switch-track ' +
  'border-switch-track-border-neutral bg-switch-track-background-neutral transition-colors ' +
  'enabled:group-hover:bg-switch-track-background-neutral-hover ' +
  'checked:border-switch-track-border-primary checked:bg-switch-track-background-primary ' +
  'enabled:checked:group-hover:bg-switch-track-background-primary-hover ' +
  'disabled:cursor-not-allowed disabled:border-switch-track-border-neutral-disabled disabled:bg-switch-track-background-neutral-disabled ' +
  'focus-visible:focus-ring-switch-primary'

const thumb =
  'pointer-events-none absolute top-switch-thumb-inset left-switch-thumb-inset size-switch-thumb-size rounded-switch-thumb-radius ' +
  'bg-switch-thumb-background-neutral transition-transform ' +
  'peer-checked:translate-x-switch-thumb-travel peer-checked:bg-switch-thumb-background-primary ' +
  'peer-disabled:bg-switch-thumb-background-neutral-disabled'

export function Switch({ label, id, className = '', ...rest }: SwitchProps) {
  const autoId = useId()
  const switchId = id || autoId

  return (
    <label
      htmlFor={switchId}
      className={
        `group inline-flex items-center gap-switch-gap py-switch-padding-y text-switch-label text-switch-label-text-neutral ` +
        `has-disabled:cursor-not-allowed has-disabled:text-switch-label-text-neutral-disabled ${className}`
      }
    >
      <span className="relative inline-flex shrink-0">
        <input {...rest} id={switchId} type="checkbox" role="switch" className={track} />
        <span aria-hidden="true" className={thumb} />
      </span>
      <span>{label}</span>
    </label>
  )
}
