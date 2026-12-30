import { useId } from 'react'
import type { ButtonHTMLAttributes } from 'react'

type SwitchSize = 'sm' | 'md'

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange' | 'role' | 'aria-checked'
  > {
  /** Si está encendido (`true`) o apagado (`false`). */
  checked: boolean
  /** Se llama con el nuevo valor cada vez que se pulsa. */
  onCheckedChange: (checked: boolean) => void
  /** Texto que explica qué se enciende o se apaga. Siempre visible, salvo con `hideLabel`. */
  label: string
  /** Ayuda que aparece debajo del texto. */
  hint?: string
  /** Oculta el texto a la vista, pero lo sigue leyendo el lector de pantalla. */
  hideLabel?: boolean
  /** Tamaño del interruptor. */
  size?: SwitchSize
}

// Carril y bolita de cada tamaño. `translate` mueve la bolita al lado derecho
// cuando está encendido: ancho del carril − ancho de la bolita − 2 × 2 px de margen.
const sizes: Record<SwitchSize, { track: string; thumb: string; on: string }> = {
  sm: { track: 'h-6 w-10', thumb: 'size-5', on: 'translate-x-4' },
  md: { track: 'h-7 w-12', thumb: 'size-6', on: 'translate-x-5' },
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  hint,
  hideLabel = false,
  size = 'md',
  id,
  disabled,
  className = '',
  'aria-describedby': extraDescribedBy,
  ...rest
}: SwitchProps) {
  const autoId = useId()
  const switchId = id || autoId
  const labelId = `${switchId}-label`
  const hintId = `${switchId}-hint`
  const describedBy =
    [hint ? hintId : null, extraDescribedBy].filter(Boolean).join(' ') ||
    undefined
  const s = sizes[size]

  return (
    <div
      className={`flex items-center gap-3 ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <div className={`min-w-0 flex-1 ${hideLabel ? 'sr-only' : ''}`}>
        {/* Pulsar el texto también cambia el interruptor, como en una casilla. */}
        <label
          id={labelId}
          htmlFor={switchId}
          className={`block font-medium wrap-anywhere text-gray-900 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {label}
        </label>
        {hint && (
          <p id={hintId} className="mt-0.5 text-sm wrap-anywhere text-gray-600">
            {hint}
          </p>
        )}
      </div>

      {/* Un botón con role="switch": el lector de pantalla dice "activado" o
          "desactivado", y se cambia con Espacio o Intro. */}
      <button
        {...rest}
        type="button"
        id={switchId}
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={(event) => {
          rest.onClick?.(event)
          if (!event.defaultPrevented) onCheckedChange(!checked)
        }}
        className={
          `relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors ` +
          `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ` +
          `disabled:cursor-not-allowed ` +
          // Apagado: gray-500 sobre blanco = 4,8:1, para que el carril se distinga
          // del fondo (WCAG pide 3:1 en controles). Encendido: emerald-700.
          `${checked ? 'bg-emerald-700' : 'bg-gray-500'} ${s.track}`
        }
      >
        <span
          aria-hidden="true"
          className={`rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${s.thumb} ${checked ? s.on : 'translate-x-0'}`}
        />
      </button>
    </div>
  )
}
