import { useId } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { IconCheck } from '@tabler/icons-react'

type SwitchSize = 'md' | 'lg'

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange' | 'children' | 'role'
  > {
  /** Texto que dice qué se enciende o se apaga. Lo lee también el lector de pantalla. */
  label: ReactNode
  /** Texto corto debajo de la etiqueta. */
  description?: ReactNode
  /** Si está encendido (`true`) o apagado (`false`). */
  checked: boolean
  /** Se llama con el nuevo valor cada vez que la persona lo pulsa. */
  onChange: (checked: boolean) => void
  /** Oculta la etiqueta a la vista, pero el lector de pantalla la sigue leyendo. */
  hideLabel?: boolean
  /** Tamaño del interruptor. */
  size?: SwitchSize
}

// Medidas del carril (la "pista") y de la bolita, y cuánto se desplaza la bolita.
const sizes: Record<SwitchSize, { track: string; thumb: string; on: string }> = {
  md: { track: 'h-7 w-12', thumb: 'size-5 [&_svg]:size-3.5', on: 'translate-x-5' },
  lg: { track: 'h-8 w-14', thumb: 'size-6 [&_svg]:size-4', on: 'translate-x-6' },
}

export function Switch({
  label,
  description,
  checked,
  onChange,
  hideLabel = false,
  size = 'md',
  id,
  disabled,
  className = '',
  onClick,
  'aria-describedby': extraDescribedBy,
  ...rest
}: SwitchProps) {
  const autoId = useId()
  const switchId = id || autoId
  const descriptionId = `${switchId}-description`
  const describedBy =
    [description ? descriptionId : null, extraDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined
  const s = sizes[size]

  return (
    <div
      className={`flex items-center gap-4 ${hideLabel ? '' : 'justify-between'} ${className}`}
    >
      <div className={hideLabel ? 'sr-only' : 'min-w-0 flex-1 hyphens-auto'}>
        {/* Pulsar la etiqueta también enciende o apaga el interruptor. */}
        <label
          htmlFor={switchId}
          className={`block font-medium wrap-anywhere ${
            disabled ? 'cursor-not-allowed text-gray-500' : 'cursor-pointer text-gray-900'
          }`}
        >
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="mt-0.5 text-sm wrap-anywhere text-gray-600">
            {description}
          </p>
        )}
      </div>

      <button
        {...rest}
        type="button"
        role="switch"
        id={switchId}
        aria-checked={checked}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) onChange(!checked)
        }}
        // El área que se puede pulsar mide al menos 44 px de alto (min-h-11),
        // aunque el carril que se ve sea más pequeño.
        className={
          'group inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full ' +
          'focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50'
        }
      >
        {/* Contraste del carril con el fondo blanco de al menos 3:1 en los dos estados:
            gray-500 = 4,8:1 · emerald-700 = 5,4:1. Además del color, cambia la posición
            de la bolita y aparece una marca, para no depender solo del color. */}
        <span
          aria-hidden="true"
          className={
            `relative inline-flex items-center rounded-full p-1 transition-colors ` +
            `group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-emerald-600 ` +
            `${s.track} ` +
            (checked
              ? 'bg-emerald-700 group-enabled:group-hover:bg-emerald-800'
              : 'bg-gray-500 group-enabled:group-hover:bg-gray-600')
          }
        >
          <span
            className={
              `flex items-center justify-center rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ` +
              `${s.thumb} ${checked ? `${s.on} text-emerald-700` : 'translate-x-0'}`
            }
          >
            {checked && <IconCheck stroke={3} />}
          </span>
        </span>
      </button>
    </div>
  )
}
