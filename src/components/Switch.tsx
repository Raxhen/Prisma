import { useId } from 'react'
import type { ButtonHTMLAttributes } from 'react'

type SwitchSize = 'sm' | 'md'

export interface SwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'role' | 'aria-checked' | 'type'
> {
  /** Si está encendido (`true`) o apagado (`false`). */
  checked: boolean
  /** Se llama con el nuevo valor cada vez que la persona lo pulsa. */
  onChange: (checked: boolean) => void
  /** Texto que dice qué se enciende o se apaga. Siempre visible salvo con `hideLabel`. */
  label: string
  /** Explicación corta debajo del texto. */
  description?: string
  /** Oculta el texto a la vista (los lectores de pantalla lo siguen leyendo). */
  hideLabel?: boolean
  /** Tamaño del interruptor. */
  size?: SwitchSize
}

// Apagado: gray-500 sobre blanco tiene 4,8:1 de contraste (WCAG pide 3:1 en controles).
// Encendido: emerald-700, el mismo verde que el botón principal.
const tracks: Record<SwitchSize, string> = {
  sm: 'h-6 w-10',
  md: 'h-7 w-12',
}

const thumbs: Record<SwitchSize, { base: string; on: string }> = {
  sm: { base: 'size-4', on: 'translate-x-4' },
  md: { base: 'size-5', on: 'translate-x-5' },
}

export function Switch({
  checked,
  onChange,
  label,
  description,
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

  return (
    <div
      className={`flex items-center gap-3 ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <div className={`min-w-0 flex-1 ${hideLabel ? 'sr-only' : ''}`}>
        {/* Un clic en el texto también cambia el interruptor. */}
        <label
          htmlFor={switchId}
          className={`block font-medium wrap-anywhere text-gray-900 ${
            size === 'sm' ? 'text-sm' : 'text-base'
          } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {label}
        </label>
        {description && (
          <p
            id={descriptionId}
            className="mt-0.5 text-sm wrap-anywhere text-gray-600"
          >
            {description}
          </p>
        )}
      </div>

      {/* role="switch": los lectores de pantalla lo anuncian como interruptor
          y dicen si está activado o desactivado. */}
      <button
        {...rest}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) onChange(!checked)
        }}
        className={
          `relative inline-flex shrink-0 items-center rounded-full p-1 transition-colors ` +
          `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ` +
          `disabled:cursor-not-allowed ` +
          `${tracks[size]} ` +
          (checked
            ? 'bg-emerald-700 hover:bg-emerald-800'
            : 'bg-gray-500 hover:bg-gray-600')
        }
      >
        <span
          aria-hidden="true"
          className={`rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${
            thumbs[size].base
          } ${checked ? thumbs[size].on : 'translate-x-0'}`}
        />
      </button>
    </div>
  )
}
