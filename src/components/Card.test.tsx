// Tests de lógica de Card, CardHeader y CardFooter (contracts/card.json): lo que hace cada prop.
// El teclado y la accesibilidad se prueban en Storybook (Card.stories.tsx).
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IconPill } from '@tabler/icons-react'
import { Badge, Card, CardFooter, CardHeader } from '@/components'

describe('Card', () => {
  it('pinta su contenido', () => {
    render(<Card>Contenido</Card>)
    expect(screen.getByText('Contenido')).toBeInTheDocument()
  })

  it('variant es outlined por defecto: con borde', () => {
    render(<Card data-testid="card">Contenido</Card>)
    expect(screen.getByTestId('card')).toHaveClass('border-card-border-outlined', 'bg-card-background-outlined')
  })

  it.each([
    ['outlined', 'border-card-border-outlined'],
    ['elevated', 'shadow-card-elevated'],
    ['filled', 'bg-card-background-filled'],
  ] as const)('variant="%s" usa los tokens de su variante', (variant, token) => {
    render(<Card variant={variant} data-testid="card">Contenido</Card>)
    expect(screen.getByTestId('card')).toHaveClass(token)
  })

  it.each(['none', 'sm', 'md', 'lg'] as const)('size="%s" usa el espacio interior de su talla', (size) => {
    render(<Card size={size} data-testid="card">Contenido</Card>)
    expect(screen.getByTestId('card')).toHaveClass(`p-card-padding-${size}`)
  })

  it('size es md por defecto', () => {
    render(<Card data-testid="card">Contenido</Card>)
    expect(screen.getByTestId('card')).toHaveClass('p-card-padding-md')
  })

  it('className se añade a sus clases', () => {
    render(<Card className="mt-6" data-testid="card">Contenido</Card>)
    expect(screen.getByTestId('card')).toHaveClass('mt-6', 'rounded-card-radius')
  })
})

describe('CardHeader', () => {
  it('heading es un encabezado h3 por defecto', () => {
    render(<CardHeader heading="Próxima cita" />)
    expect(screen.getByRole('heading', { level: 3, name: 'Próxima cita' })).toBeInTheDocument()
  })

  it.each([2, 3, 4, 5, 6] as const)('headingLevel=%i elige el nivel del encabezado', (level) => {
    render(<CardHeader heading="Próxima cita" headingLevel={level} />)
    expect(screen.getByRole('heading', { level, name: 'Próxima cita' })).toBeInTheDocument()
  })

  it('headingLevel no cambia el tamaño de la letra', () => {
    render(<CardHeader heading="Próxima cita" headingLevel={2} />)
    expect(screen.getByRole('heading')).toHaveClass('text-card-heading')
  })

  it('description sale debajo del encabezado; sin ella no hay párrafo', () => {
    const { rerender, container } = render(<CardHeader heading="Análisis" />)
    expect(container.querySelector('p')).toBeNull()
    rerender(<CardHeader heading="Análisis" description="Resultados de marzo" />)
    expect(screen.getByText('Resultados de marzo').tagName).toBe('P')
  })

  it('iconStart sale delante del encabezado, oculto al lector', () => {
    render(<CardHeader heading="Medicación" iconStart={<IconPill data-testid="icono" />} />)
    expect(screen.getByTestId('icono').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('action sale a la derecha, después del encabezado', () => {
    render(<CardHeader heading="Análisis" action={<Badge>Nuevo</Badge>} />)
    const heading = screen.getByRole('heading')
    const badge = screen.getByText('Nuevo')
    expect(heading.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('CardFooter', () => {
  it('pinta su contenido y añade className', () => {
    render(<CardFooter className="pt-2" data-testid="pie">Acciones</CardFooter>)
    expect(screen.getByTestId('pie')).toHaveTextContent('Acciones')
    expect(screen.getByTestId('pie')).toHaveClass('pt-2', 'gap-card-footer-gap')
  })
})
