// Tests de lógica de EmptyState (contracts/empty-state.json): lo que hace cada prop. El
// teclado y la accesibilidad se prueban en Storybook (EmptyState.stories.tsx).
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IconSparkles } from '@tabler/icons-react'
import { Button, EmptyState } from '@/components'

describe('EmptyState', () => {
  it('heading es un h2 por defecto', () => {
    render(<EmptyState heading="Todavía no hay mensajes" />)
    expect(screen.getByRole('heading', { level: 2, name: 'Todavía no hay mensajes' })).toBeInTheDocument()
  })

  it.each([3, 4, 5, 6] as const)('headingLevel=%i cambia el nivel del título, no su tamaño', (level) => {
    render(<EmptyState heading="Sin citas" headingLevel={level} />)
    const h = screen.getByRole('heading', { level, name: 'Sin citas' })
    expect(h).toHaveClass('text-empty-state-heading')
  })

  it('description sale debajo del título; sin ella, no hay frase', () => {
    const { rerender, container } = render(<EmptyState heading="Sin citas" description="Pide una cita a tu médico." />)
    expect(screen.getByText('Pide una cita a tu médico.').tagName).toBe('P')
    rerender(<EmptyState heading="Sin citas" />)
    expect(container.querySelector('p')).toBeNull()
  })

  it('iconStart va en una caja oculta al lector de pantalla, encima del título', () => {
    const { container } = render(<EmptyState heading="Sin citas" iconStart={<IconSparkles />} />)
    const box = container.querySelector('svg')!.parentElement!
    expect(box).toHaveAttribute('aria-hidden', 'true')
    expect(box.compareDocumentPosition(screen.getByRole('heading')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('footer pone los botones debajo del texto; sin él, no hay botones', () => {
    const { rerender } = render(
      <EmptyState heading="Sin citas" footer={<Button variant="secondary">Pedir cita</Button>} />,
    )
    expect(screen.getByRole('button', { name: 'Pedir cita' })).toBeInTheDocument()
    rerender(<EmptyState heading="Sin citas" />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('className y los atributos de HTML llegan a la caja', () => {
    render(<EmptyState heading="Sin citas" className="flex-1" data-testid="vacio" />)
    expect(screen.getByTestId('vacio')).toHaveClass('flex-1')
  })
})
