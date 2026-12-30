import { useEffect, useRef, useState } from 'react'
import {
  IconMessageChatbot,
  IconSparkles,
  IconTrash,
} from '@tabler/icons-react'
import {
  Badge,
  Button,
  Conversation,
  ConversationComposer,
  ConversationMessage,
  EmptyState,
  PageHeader,
} from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Asistente (antes)'

type Message = {
  id: number
  author: 'user' | 'assistant'
  text: string
  time: string
}

const suggestions = [
  'Hoy me siento sin energía',
  '¿Cuándo es mi próxima revisión?',
  'Ayúdame a recordar mi medicación',
]

// Todavía no hay un agente de IA de verdad: la pantalla responde con un texto fijo.
const fakeReply =
  'Gracias por contármelo. Aún estoy en pruebas, pero pronto podré ayudarte con tus citas, tu medicación y cómo te sientes.'

function now() {
  return new Date().toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Antes() {
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const nextId = useRef(1)
  const rootRef = useRef<HTMLDivElement>(null)

  // Baja el historial hasta el último mensaje cada vez que llega uno nuevo.
  useEffect(() => {
    const log = rootRef.current?.querySelector('[role="log"]')
    log?.scrollTo({ top: log.scrollHeight })
  }, [messages, thinking])

  // Respuesta simulada del asistente.
  useEffect(() => {
    if (!thinking) return
    const timer = setTimeout(() => {
      setMessages((list) => [
        ...list,
        { id: nextId.current++, author: 'assistant', text: fakeReply, time: now() },
      ])
      setThinking(false)
    }, 900)
    return () => clearTimeout(timer)
  }, [thinking])

  function send(text: string) {
    const clean = text.trim()
    if (!clean || thinking) return
    setMessages((list) => [
      ...list,
      { id: nextId.current++, author: 'user', text: clean, time: now() },
    ])
    setDraft('')
    setThinking(true)
  }

  return (
    <div ref={rootRef} className="mx-auto flex h-full max-w-3xl flex-col">
      <PageHeader
        heading="Asistente"
        description="Habla sobre cómo te sientes"
        iconStart={<IconMessageChatbot />}
        action={
          messages.length > 0 ? (
            <Button
              variant="error"
              size="sm"
              iconStart={<IconTrash />}
              onClick={() => setMessages([])}
              disabled={thinking}
            >
              Borrar conversación
            </Button>
          ) : (
            <Badge variant="info">En pruebas</Badge>
          )
        }
      />

      <Conversation aria-label="Historial de mensajes">
        {messages.length === 0 ? (
          <EmptyState
            heading="¿En qué te ayudo hoy?"
            description="Cuéntame cómo te sientes o pregúntame por tus citas y tu medicación."
            iconStart={<IconSparkles />}
            footer={suggestions.map((s) => (
              <Button key={s} variant="secondary" onClick={() => send(s)}>
                {s}
              </Button>
            ))}
          />
        ) : (
          [
            ...messages.map((m) => (
              <ConversationMessage key={m.id} author={m.author} timestamp={m.time}>
                {m.text}
              </ConversationMessage>
            )),
            thinking && (
              <ConversationMessage key="pensando" author="assistant" isLoading>
                El asistente está escribiendo…
              </ConversationMessage>
            ),
          ]
        )}
      </Conversation>

      <ConversationComposer
        label="Mensaje"
        placeholder="¿Cuándo es mi próxima cita?"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onSubmit={send}
        disabled={thinking}
      />
    </div>
  )
}
