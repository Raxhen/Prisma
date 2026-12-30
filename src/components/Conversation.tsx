import { Children, isValidElement, useId } from 'react'
import type { ChangeEvent, FormEvent, HTMLAttributes, ReactNode } from 'react'
import { IconSend } from '@tabler/icons-react'
import { Button, Input } from '@/components'

// Todas las clases de color, espaciado, radio, borde y tipografía salen de los tokens de
// componente de Conversation (tokens/tokens.json → component.conversation). max-w-4/5 es de
// colocación: Prisma no tiene tokens de ancho.

export interface ConversationProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-label'> {
  /** Nombre del historial para el lector de pantalla, como «Historial de mensajes». */
  'aria-label': string
  /** Los ConversationMessage, en orden, o un EmptyState mientras no hay mensajes. */
  children?: ReactNode
}

/**
 * El historial de mensajes. Con role="log", el lector de pantalla lee cada mensaje nuevo
 * sin interrumpir. Se alcanza con Tab (tabIndex=0) para desplazarlo con las flechas.
 */
export function Conversation({ children, className = '', ...rest }: ConversationProps) {
  const hasMessages = Children.toArray(children).some((c) => isValidElement(c) && c.type === ConversationMessage)
  return (
    <div
      role="log"
      aria-live="polite"
      tabIndex={0}
      className={`flex min-h-0 flex-1 flex-col overflow-y-auto bg-conversation-background-neutral-subtle outline-none focus-visible:focus-ring-conversation-primary ${className}`}
      {...rest}
    >
      {/* Con mensajes, una lista (ol) con un li por mensaje. Sin ellos, como un EmptyState,
          el contenido va centrado y sin lista: una lista solo puede tener li. */}
      {hasMessages ? (
        <ol className="flex flex-1 flex-col gap-conversation-gap p-conversation-padding">{children}</ol>
      ) : (
        <div className="flex flex-1 flex-col justify-center p-conversation-padding">{children}</div>
      )}
    </div>
  )
}

interface ConversationMessageBase extends HTMLAttributes<HTMLLIElement> {
  /** La hora del mensaje, ya escrita, como «10:42». */
  timestamp?: string
  /** El texto del mensaje, o el aviso «El asistente está escribiendo…» con isLoading. */
  children?: ReactNode
}

/**
 * Las props de ConversationMessage. isLoading solo existe con author="assistant": en la
 * burbuja de la persona, el texto suave no se leería sobre el color de la marca.
 */
export type ConversationMessageProps = ConversationMessageBase &
  (
    | {
        /** Quién escribe: «user» es la persona que usa la app. */
        author: 'user'
        isLoading?: never
      }
    | {
        /** Quién escribe: «assistant» es el asistente. */
        author: 'assistant'
        /** El mensaje todavía se está escribiendo: enseña children con el texto suave y sin hora. */
        isLoading?: boolean
      }
  )

const bubbles = {
  user: 'rounded-br-conversation-message-radius-corner bg-conversation-message-background-primary text-conversation-message-text-primary-inverse',
  assistant:
    'rounded-bl-conversation-message-radius-corner border-width-conversation-message border-conversation-message-border-neutral bg-conversation-message-background-neutral text-conversation-message-text-neutral',
}
const timestamps = {
  user: 'text-conversation-message-text-primary-inverse',
  assistant: 'text-conversation-message-text-neutral-subtle',
}

export function ConversationMessage({
  author,
  timestamp,
  isLoading = false,
  children,
  className = '',
  ...rest
}: ConversationMessageProps) {
  const mine = author === 'user'
  return (
    <li className={`flex ${mine ? 'justify-end' : 'justify-start'} ${className}`} {...rest}>
      <div
        aria-busy={isLoading || undefined}
        className={`max-w-4/5 rounded-conversation-message-radius px-conversation-message-padding-x py-conversation-message-padding-y ${bubbles[author]}`}
      >
        <span className="sr-only">{mine ? 'Tú dijiste:' : 'El asistente dijo:'} </span>
        <p className={`text-conversation-content wrap-anywhere whitespace-pre-wrap ${isLoading ? 'text-conversation-message-text-neutral-subtle' : ''}`}>
          {children}
        </p>
        {timestamp && !isLoading && (
          <p className={`mt-conversation-timestamp-margin-top text-conversation-timestamp ${timestamps[author]}`}>{timestamp}</p>
        )}
      </div>
    </li>
  )
}

export interface ConversationComposerProps
  extends Omit<HTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onChange'> {
  /** Etiqueta visible del campo, como «Mensaje». Siempre se ve. */
  label: string
  /** Texto de ejemplo del campo vacío. */
  placeholder?: string
  /** Lo que hay escrito en el campo. */
  value: string
  /** Lo que pasa al escribir. El texto nuevo está en event.target.value. */
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  /** Lo que pasa al enviar, con el texto sin espacios al principio ni al final. Solo si hay algo escrito. */
  onSubmit: (text: string) => void
  /** No deja enviar, por ejemplo mientras el asistente responde. */
  disabled?: boolean
}

export function ConversationComposer({
  label,
  placeholder = 'Escribe aquí…',
  value,
  onChange,
  onSubmit,
  disabled = false,
  className = '',
  ...rest
}: ConversationComposerProps) {
  const id = useId()
  const text = value.trim()
  const canSend = text !== '' && !disabled
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (canSend) onSubmit(text)
  }
  return (
    <form
      onSubmit={handleSubmit}
      className={`flex shrink-0 items-end gap-conversation-composer-gap border-width-conversation-composer border-x-0 border-b-0 border-conversation-composer-border-neutral bg-conversation-composer-background-neutral p-conversation-composer-padding ${className}`}
      {...rest}
    >
      <Input id={id} label={label} placeholder={placeholder} value={value} onChange={onChange} autoComplete="off" className="flex-1" />
      <Button type="submit" iconStart={<IconSend />} disabled={!canSend}>
        Enviar
      </Button>
    </form>
  )
}
