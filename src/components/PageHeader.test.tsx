// Tests de lógica de PageHeader (contracts/page-header.json): lo que hace cada prop. El
// teclado y la accesibilidad se prueban en Storybook (PageHeader.stories.tsx).
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IconMessageChatbot } from '@tabler/icons-react'
import { Badge, PageHeader } from '@/components'

describe('PageHeader', () => {
  it('pinta heading en el h1, dentro de un header', () => {
    render(<PageHeader heading="Asistente" />)
    const h1 = screen.getByRole('heading', { level: 1, name: 'Asistente' })
    expect(h1.closest('header')).toBeInTheDocument()
  })

  it('description sale debajo del título; sin ella, no hay frase', () => {
    const { rerender, container } = render(<PageHeader heading="Asistente" description="Habla sobre cómo te sientes" />)
    expect(screen.getByText('Habla sobre cómo te sientes').tagName).toBe('P')
    rerender(<PageHeader heading="Asistente" />)
    expect(container.querySelector('p')).toBeNull()
  })

  it('iconStart va en una caja oculta al lector de pantalla; sin él, no hay caja', () => {
    const { rerender, container } = render(<PageHeader heading="Asistente" iconStart={<IconMessageChatbot />} />)
    const box = container.querySelector('svg')!.parentElement!
    expect(box).toHaveAttribute('aria-hidden', 'true')
    rerender(<PageHeader heading="Asistente" />)
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('action sale a la derecha, después del título', () => {
    render(<PageHeader heading="Asistente" action={<Badge variant="info">En pruebas</Badge>} />)
    const h1 = screen.getByRole('heading', { level: 1 })
    const badge = screen.getByText('En pruebas')
    expect(h1.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('className y los atributos de HTML llegan al header', () => {
    render(<PageHeader heading="Asistente" className="mx-auto" data-testid="cabecera" />)
    expect(screen.getByTestId('cabecera').tagName).toBe('HEADER')
    expect(screen.getByTestId('cabecera')).toHaveClass('mx-auto')
  })
})
