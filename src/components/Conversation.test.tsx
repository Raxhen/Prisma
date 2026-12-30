// Tests de lógica de Conversation, ConversationMessage y ConversationComposer
// (contracts/conversation.json): cada prop y los estados loading y disabled. El foco del
// historial, el teclado y la accesibilidad se prueban en Storybook (Conversation.stories.tsx).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Conversation, ConversationComposer, ConversationMessage, EmptyState } from '@/components'
import type { ConversationComposerProps } from '@/components'

describe('Conversation', () => {
  it('es un historial (role="log") con su nombre, que avisa sin interrumpir y se alcanza con Tab', () => {
    render(<Conversation aria-label="Historial de mensajes" />)
    const log = screen.getByRole('log', { name: 'Historial de mensajes' })
    expect(log).toHaveAttribute('aria-live', 'polite')
    expect(log).toHaveAttribute('tabindex', '0')
  })

  it('con mensajes, los pone en una lista, en orden', () => {
    render(
      <Conversation aria-label="Historial">
        <ConversationMessage author="user">Hola</ConversationMessage>
        <ConversationMessage author="assistant">¿En qué te ayudo?</ConversationMessage>
      </Conversation>,
    )
    const items = screen.getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toEqual(['Tú dijiste: Hola', 'El asistente dijo: ¿En qué te ayudo?'])
    expect(screen.getByRole('list')).toBeInTheDocument()
  })

  it('sin mensajes, el contenido (un EmptyState) va sin lista', () => {
    render(
      <Conversation aria-label="Historial">
        <EmptyState heading="Todavía no hay mensajes" />
      </Conversation>,
    )
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Todavía no hay mensajes' })).toBeInTheDocument()
  })
})

describe('ConversationMessage', () => {
  const enLista = (ui: React.ReactNode) => render(<ol>{ui}</ol>)

  it('author="user": a la derecha, con el color de la marca, y el lector dice «Tú dijiste»', () => {
    enLista(<ConversationMessage author="user">Hola</ConversationMessage>)
    const li = screen.getByRole('listitem')
    expect(li).toHaveClass('justify-end')
    expect(li.firstElementChild).toHaveClass('bg-conversation-message-background-primary')
    expect(screen.getByText('Tú dijiste:')).toHaveClass('sr-only')
  })

  it('author="assistant": a la izquierda, con borde, y el lector dice «El asistente dijo»', () => {
    enLista(<ConversationMessage author="assistant">Hola</ConversationMessage>)
    const li = screen.getByRole('listitem')
    expect(li).toHaveClass('justify-start')
    expect(li.firstElementChild).toHaveClass('border-conversation-message-border-neutral')
    expect(screen.getByText('El asistente dijo:')).toBeInTheDocument()
  })

  it('timestamp sale debajo del texto', () => {
    enLista(
      <ConversationMessage author="user" timestamp="10:42">
        Hola
      </ConversationMessage>,
    )
    expect(screen.getByText('10:42')).toHaveClass('text-conversation-timestamp')
  })

  it('isLoading (estado loading): texto suave, ocupado y sin hora', () => {
    enLista(
      <ConversationMessage author="assistant" timestamp="10:42" isLoading>
        El asistente está escribiendo…
      </ConversationMessage>,
    )
    const texto = screen.getByText('El asistente está escribiendo…')
    expect(texto).toHaveClass('text-conversation-message-text-neutral-subtle')
    expect(texto.parentElement).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('10:42')).toBeNull()
  })

  it('isLoading solo existe con author="assistant": con "user", TypeScript da error', () => {
    // @ts-expect-error: el texto suave no se leería sobre la burbuja de la persona.
    const mal = <ConversationMessage author="user" isLoading />
    expect(mal.props.author).toBe('user')
  })

  it('sin isLoading, no está ocupado', () => {
    enLista(<ConversationMessage author="assistant">Hola</ConversationMessage>)
    expect(screen.getByText('Hola').parentElement).not.toHaveAttribute('aria-busy')
  })
})

describe('ConversationComposer', () => {
  function Composer(props: Partial<ConversationComposerProps> & { onSubmit: (t: string) => void }) {
    const [value, setValue] = useState('')
    return <ConversationComposer label="Mensaje" value={value} onChange={(e) => setValue(e.target.value)} {...props} />
  }

  it('label es la etiqueta visible del campo, y placeholder su texto de ejemplo', () => {
    render(<Composer onSubmit={vi.fn()} placeholder="¿Cuándo es mi próxima cita?" />)
    const campo = screen.getByLabelText('Mensaje')
    expect(campo).toHaveAttribute('placeholder', '¿Cuándo es mi próxima cita?')
  })

  it('sin placeholder, el campo no tiene texto de ejemplo', () => {
    render(<Composer onSubmit={vi.fn()} />)
    expect(screen.getByLabelText('Mensaje')).not.toHaveAttribute('placeholder')
  })

  it('con el campo vacío, o solo con espacios, Enviar está desactivado', async () => {
    render(<Composer onSubmit={vi.fn()} />)
    const enviar = screen.getByRole('button', { name: 'Enviar' })
    expect(enviar).toBeDisabled()
    await userEvent.type(screen.getByLabelText('Mensaje'), '   ')
    expect(enviar).toBeDisabled()
  })

  it('onSubmit recibe el texto sin espacios al principio ni al final, con el botón o con Intro', async () => {
    const onSubmit = vi.fn()
    render(<Composer onSubmit={onSubmit} />)
    const campo = screen.getByLabelText('Mensaje')
    await userEvent.type(campo, '  Hola  ')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
    await userEvent.type(campo, '{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(2)
    expect(onSubmit).toHaveBeenNthCalledWith(1, 'Hola')
  })

  it('onChange recibe lo que se escribe', async () => {
    const onChange = vi.fn()
    render(<ConversationComposer label="Mensaje" value="" onChange={onChange} onSubmit={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Mensaje'), 'a')
    expect(onChange).toHaveBeenCalled()
  })

  it('disabled (estado disabled): no deja enviar aunque haya texto', async () => {
    const onSubmit = vi.fn()
    render(<Composer onSubmit={onSubmit} disabled />)
    const campo = screen.getByLabelText('Mensaje')
    await userEvent.type(campo, 'Hola{Enter}')
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('className y los atributos de HTML llegan al formulario', () => {
    render(<Composer onSubmit={vi.fn()} className="mt-space-md" data-testid="barra" />)
    expect(screen.getByTestId('barra').tagName).toBe('FORM')
    expect(screen.getByTestId('barra')).toHaveClass('mt-space-md')
  })
})
