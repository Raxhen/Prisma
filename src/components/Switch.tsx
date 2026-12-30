import { useId } from 'react'
import type { ButtonHTMLAttributes } from 'react'

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange' | 'role' | 'aria-checked' | 'children'
  > {
  /** Si está activado (`true`) o desactivado (`false`). */
  checked: boolean
  /** Se llama con el nuevo valor cada vez que la persona lo cambia. */
  onChange: (checked: boolean) => void
  /** Qué se activa o desactiva. Los lectores de pantalla siempre lo leen. */
  label: string
  /** Explicación corta debajo del texto. */
  description?: string
  /** Oculta el texto en pantalla (sigue disponible para lectores de pantalla). */
  hideLabel?: boolean
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  hideLabel = false,
  disabled,
  id,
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
      className={`flex items-start gap-3 ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <div className={`min-w-0 flex-1 ${hideLabel ? 'sr-only' : ''}`}>
        {/* Un <label> que apunta al botón: pulsar el texto también cambia el interruptor. */}
        <label
          htmlFor={switchId}
          className={`text-base font-medium wrap-anywhere text-gray-900 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="mt-0.5 text-sm text-gray-600">
            {description}
          </p>
        )}
      </div>

      {/* role="switch" + aria-checked: los lectores de pantalla dicen
          "interruptor, activado" o "desactivado". Se usa con Espacio o Intro. */}
      <button
        {...rest}
        type="button"
        id={switchId}
        role="switch"
        aria-checked={checked}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) onChange(!checked)
        }}
        // Zona pulsable de 44 px de alto aunque la pista mida 28 px.
        className="group -my-2 inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed"
      >
        {/* Contraste de la pista con el fondo blanco (mínimo 3:1 para elementos que no son
            texto): gray-500 = 4,8:1 · emerald-700 = 5,4:1. */}
        <span
          aria-hidden="true"
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
            checked
              ? 'bg-emerald-700 group-enabled:group-hover:bg-emerald-800'
              : 'bg-gray-500 group-enabled:group-hover:bg-gray-600'
          }`}
        >
          {/* El círculo cambia de lado: el estado no depende solo del color. */}
          <span
            className={`absolute left-1 size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${
              checked ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </span>
      </button>
    </div>
  )
}
