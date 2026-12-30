import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import { IconSparkles } from '@tabler/icons-react'
import { Button, Conversation, ConversationComposer, ConversationMessage, EmptyState } from '@/components'

type Mensaje = { author: 'user' | 'assistant'; text: string; timestamp: string }

const ejemplo: Mensaje[] = [
  { author: 'user', text: 'Hoy me siento sin energía', timestamp: '10:40' },
  {
    author: 'assistant',
    text: 'Gracias por contármelo. ¿Has dormido bien esta semana?\nSi quieres, lo apuntamos para tu próxima revisión.',
    timestamp: '10:41',
  },
  { author: 'user', text: 'Duermo unas cinco horas cada noche', timestamp: '10:42' },
]

/** Una conversación entera, con su barra para escribir, que responde con un texto fijo. */
function Chat({ inicial = ejemplo, escribiendo = false }: { inicial?: Mensaje[]; escribiendo?: boolean }) {
  const [mensajes, setMensajes] = useState(inicial)
  const [borrador, setBorrador] = useState('')
  return (
    <div className="flex h-96 flex-col">
      <Conversation aria-label="Historial de mensajes">
        {mensajes.length === 0 ? (
          <EmptyState
            iconStart={<IconSparkles />}
            heading="¿En qué te ayudo hoy?"
            description="Cuéntame cómo te sientes o pregúntame por tus citas y tu medicación."
            footer={<Button variant="secondary">Hoy me siento sin energía</Button>}
          />
        ) : (
          mensajes.map((m, i) => (
            <ConversationMessage key={i} author={m.author} timestamp={m.timestamp}>
              {m.text}
            </ConversationMessage>
          ))
        )}
        {escribiendo && (
          <ConversationMessage author="assistant" isLoading>
            El asistente está escribiendo…
          </ConversationMessage>
        )}
      </Conversation>
      <ConversationComposer
        label="Mensaje"
        placeholder="¿Cuándo es mi próxima cita?"
        value={borrador}
        onChange={(e) => setBorrador(e.target.value)}
        onSubmit={(text) => {
          setMensajes((list) => [...list, { author: 'user', text, timestamp: '10:43' }])
          setBorrador('')
        }}
        disabled={escribiendo}
      />
    </div>
  )
}

const meta = {
  title: 'Componentes/Conversation',
  component: Conversation,
  args: { 'aria-label': 'Historial de mensajes' },
} satisfies Meta<typeof Conversation>

export default meta
type Story = StoryObj<typeof meta>

/** La conversación con el asistente: tus mensajes a la derecha y los suyos a la izquierda. */
export const Playground: Story = {
  render: () => <Chat />,
}

/** Sin mensajes: un EmptyState dentro del historial. */
export const Vacia: Story = {
  render: () => <Chat inicial={[]} />,
}

/** Mientras el asistente responde: el aviso con isLoading y la barra con disabled. */
export const Escribiendo: Story = {
  render: () => <Chat escribiendo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('El asistente está escribiendo…').closest('[aria-busy]')).not.toBeNull()
    await userEvent.type(canvas.getByRole('textbox', { name: 'Mensaje' }), 'Hola')
    await expect(canvas.getByRole('button', { name: 'Enviar' })).toBeDisabled()
  },
}

/**
 * Tab llega al historial, con el anillo doble, y después al campo del mensaje. Con algo
 * escrito, Tab llega al botón Enviar, y Enter envía el mensaje.
 */
export const Teclado: Story = {
  render: () => <Chat />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const log = canvas.getByRole('log', { name: 'Historial de mensajes' })
    await userEvent.tab()
    await expect(log).toHaveFocus()
    await expectFocusRing(log)
    await userEvent.tab()
    const field = canvas.getByRole('textbox', { name: 'Mensaje' })
    await expect(field).toHaveFocus()
    // El anillo se pinta en la caja que envuelve el campo (como en Input).
    await expectFocusRing(field.parentElement!)
    await userEvent.keyboard('Gracias')
    await userEvent.tab()
    const send = canvas.getByRole('button', { name: 'Enviar' })
    await expect(send).toHaveFocus()
    await expectFocusRing(send)
    await userEvent.keyboard('{Enter}')
    await expect(within(log).getByText('Gracias')).toBeInTheDocument()
    await expect(field).toHaveValue('')
  },
}
