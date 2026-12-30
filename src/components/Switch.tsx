import { useId, useState } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { IconCheck } from '@tabler/icons-react'

type SwitchSize = 'sm' | 'md'

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange' | 'value' | 'defaultValue' | 'children'
  > {
  /** Qué se enciende o se apaga. Siempre hace falta, aunque esté oculto. */
  label: ReactNode
  /** Texto corto debajo de la etiqueta. */
  description?: ReactNode
  /** Oculta la etiqueta a la vista (la sigue leyendo el lector de pantalla). */
  hideLabel?: boolean
  /** Encendido o apagado, si lo controla quien usa el Switch. */
  checked?: boolean
  /** Estado inicial, si el Switch se controla solo. */
  defaultChecked?: boolean
  /** Se llama con el nuevo estado cada vez que se pulsa. */
  onChange?: (checked: boolean) => void
  /** Tamaño del interruptor. */
  size?: SwitchSize
}

// Medidas del carril (track) y de la bola (thumb), y cuánto se mueve la bola.
const sizes: Record<
  SwitchSize,
  { track: string; thumb: string; on: string; icon: string }
> = {
  sm: { track: 'h-6 w-10', thumb: 'size-5', on: 'translate-x-4', icon: 'size-3' },
  md: { track: 'h-7 w-12', thumb: 'size-6', on: 'translate-x-5', icon: 'size-4' },
}

export function Switch({
  label,
  description,
  hideLabel = false,
  checked,
  defaultChecked = false,
  onChange,
  size = 'md',
  disabled,
  id,
  className = '',
  onClick,
  'aria-describedby': extraDescribedBy,
  ...rest
}: SwitchProps) {
  const autoId = useId()
  const switchId = id || autoId
  const labelId = `${switchId}-label`
  const descriptionId = `${switchId}-description`
  const describedBy =
    [description ? descriptionId : null, extraDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined

  // Funciona de las dos formas: controlado (con `checked`) o por su cuenta.
  const [internal, setInternal] = useState(defaultChecked)
  const isOn = checked ?? internal
  const s = sizes[size]

  return (
    <div
      className={`flex items-center gap-3 ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      {/* min-w-0 y wrap-anywhere: un nombre largo de medicamento se parte en vez de
          empujar el interruptor fuera de la tarjeta. */}
      <div className={`min-w-0 flex-1 hyphens-auto ${hideLabel ? 'sr-only' : ''}`}>
        {/* Al pulsar la etiqueta también se cambia el interruptor: la zona que se
            puede tocar es más grande. */}
        <label
          id={labelId}
          htmlFor={switchId}
          className={`block font-medium wrap-anywhere text-gray-900 ${
            disabled ? 'cursor-not-allowed' : 'cursor-pointer'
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

      {/* role="switch" + aria-checked: el lector de pantalla dice "interruptor,
          activado" o "desactivado". Con el teclado se cambia con Espacio o Intro. */}
      <button
        {...rest}
        type="button"
        id={switchId}
        role="switch"
        aria-checked={isOn}
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (checked === undefined) setInternal(!isOn)
          onChange?.(!isOn)
        }}
        // Apagado gris-500 y encendido emerald-700: los dos tienen más de 3:1 de
        // contraste con el fondo blanco, como pide WCAG para los controles.
        // El área táctil llega a 44 px de alto gracias al relleno (py) del botón.
        className={
          `relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors ` +
          `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ` +
          `disabled:cursor-not-allowed ` +
          `before:absolute before:-inset-y-2 before:-inset-x-1 before:content-[''] ` +
          `${s.track} ` +
          (isOn
            ? 'bg-emerald-700 hover:bg-emerald-800'
            : 'bg-gray-500 hover:bg-gray-600')
        }
      >
        <span
          aria-hidden="true"
          className={`flex items-center justify-center rounded-full bg-white text-emerald-700 shadow-sm transition-transform motion-reduce:transition-none ${s.thumb} ${
            isOn ? s.on : 'translate-x-0'
          }`}
        >
          {/* El check deja claro que está encendido sin depender solo del color. */}
          {isOn && <IconCheck className={s.icon} stroke={3} />}
        </span>
      </button>
    </div>
  )
}
