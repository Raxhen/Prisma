import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'

type TextareaSize = 'sm' | 'md' | 'lg'

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  /**
   * Texto que explica qué hay que escribir. Es obligatorio y siempre visible: es el nombre
   * del área de texto para el lector de pantalla (docs/accesibilidad.md, regla 3).
   */
  label: string
  /** Ayuda que aparece debajo. */
  hint?: string
  /**
   * Marca el área de texto como no válida: borde y anillo de foco rojos, y `aria-invalid`.
   * Si no se pone, no es válida cuando tiene `errorMessage`.
   */
  invalid?: boolean
  /** Texto del error. Se enseña debajo, unido al área de texto, cuando no es válida. */
  errorMessage?: string
  /** Tamaño de la letra y del relleno. */
  size?: TextareaSize
}

// Todas las clases de color, espaciado, radio, borde y tipografía salen de los tokens
// de componente de Textarea (tokens/tokens.json → component.textarea). La lista completa
// de token → clase está en docs/tokens.md.
const sizes: Record<TextareaSize, string> = {
  sm: 'py-textarea-padding-y-sm text-textarea-sm',
  md: 'py-textarea-padding-y-md text-textarea-md',
  lg: 'py-textarea-padding-y-lg text-textarea-lg',
}

export function Textarea({
  label,
  hint,
  invalid,
  errorMessage,
  size = 'md',
  rows = 4,
  id,
  className = '',
  'aria-describedby': extraDescribedBy,
  ...rest
}: TextareaProps) {
  const autoId = useId()
  const textareaId = id || autoId
  const hintId = `${textareaId}-hint`
  const errorId = `${textareaId}-error`
  const isInvalid = invalid ?? Boolean(errorMessage)
  const showError = isInvalid && Boolean(errorMessage)
  const describedBy =
    [showError ? errorId : null, hint ? hintId : null, extraDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className={`flex flex-col gap-textarea-gap ${className}`}>
      <label
        htmlFor={textareaId}
        className="text-textarea-label text-textarea-label-text-neutral"
      >
        {label}
        {rest.required && (
          <span
            className="ml-textarea-required-margin-left text-textarea-required-text-danger"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      <textarea
        {...rest}
        id={textareaId}
        rows={rows}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className={
          // resize-y: la persona puede hacerla más alta, pero no más ancha (colocación).
          `w-full resize-y rounded-textarea-radius border-width-textarea bg-textarea-background-neutral px-textarea-padding-x ` +
          `text-textarea-text-neutral placeholder:text-textarea-placeholder-text-neutral ` +
          `disabled:cursor-not-allowed disabled:bg-textarea-background-neutral-disabled disabled:text-textarea-text-neutral-disabled ` +
          `${sizes[size]} ` +
          // Anillo de foco doble (docs/accesibilidad.md, regla 2): se ve al llegar con el teclado o con un clic.
          (isInvalid
            ? 'border-textarea-border-danger focus:focus-ring-textarea-danger'
            : 'border-textarea-border-neutral focus:focus-ring-textarea-primary')
        }
      />

      {showError && (
        <p id={errorId} className="text-textarea-error text-textarea-error-text-danger">
          {errorMessage}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-textarea-hint text-textarea-hint-text-neutral">
          {hint}
        </p>
      )}
    </div>
  )
}
