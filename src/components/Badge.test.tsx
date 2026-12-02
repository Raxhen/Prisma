// Tests de lógica de Badge (contracts/badge.json): lo que hace cada prop.
// La accesibilidad se prueba en Storybook (Badge.stories.tsx).
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IconCheck } from '@tabler/icons-react'
import { Badge } from '@/components'

describe('Badge', () => {
  it('children es el texto de la etiqueta', () => {
    render(<Badge>Confirmada</Badge>)
    expect(screen.getByText('Confirmada')).toBeInTheDocument()
  })

  it('variant es neutral por defecto', () => {
    render(<Badge>Pendiente</Badge>)
    expect(screen.getByText('Pendiente')).toHaveClass('bg-badge-background-neutral', 'text-badge-text-neutral')
  })

  it.each(['neutral', 'info', 'success', 'warning', 'error'] as const)(
    'variant="%s" usa el fondo, el borde y el texto de su variante',
    (variant) => {
      render(<Badge variant={variant}>Estado</Badge>)
      expect(screen.getByText('Estado')).toHaveClass(
        `bg-badge-background-${variant}`,
        `border-badge-border-${variant}`,
        `text-badge-text-${variant}`,
      )
    },
  )

  it.each(['sm', 'md'] as const)('size="%s" usa el relleno y la letra de su tamaño', (size) => {
    render(<Badge size={size}>Estado</Badge>)
    expect(screen.getByText('Estado')).toHaveClass(`px-badge-padding-x-${size}`, `text-badge-${size}`)
  })

  it('size es md por defecto', () => {
    render(<Badge>Estado</Badge>)
    expect(screen.getByText('Estado')).toHaveClass('text-badge-md')
  })

  it('iconStart sale delante del texto, oculto al lector', () => {
    render(<Badge iconStart={<IconCheck data-testid="icono" />}>Confirmada</Badge>)
    const badge = screen.getByText('Confirmada')
    const icon = screen.getByTestId('icono')
    expect(badge.firstElementChild).toContainElement(icon)
    expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('sin iconStart no pinta la caja del icono', () => {
    render(<Badge>Confirmada</Badge>)
    expect(screen.getByText('Confirmada').children).toHaveLength(0)
  })

  it('className se añade a sus clases', () => {
    render(<Badge className="ml-2">Estado</Badge>)
    expect(screen.getByText('Estado')).toHaveClass('ml-2', 'bg-badge-background-neutral')
  })
})
