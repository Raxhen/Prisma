// Tests de lógica de Button (contracts/button.json): lo que hace cada prop y cada estado.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook (Button.stories.tsx).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { IconArrowRight, IconPlus } from '@tabler/icons-react'
import { Button } from '@/components'

describe('Button', () => {
  it('por defecto es de tipo button, para no enviar un formulario sin querer', () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute('type', 'button')
  })

  it('type cambia el tipo del botón', () => {
    render(<Button type="submit">Enviar</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('variant es primary por defecto', () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-button-background-primary', 'text-button-text-primary')
  })

  it.each([
    ['primary', 'bg-button-background-primary'],
    ['secondary', 'bg-button-background-secondary'],
    ['ghost', 'text-button-text-ghost'],
    ['error', 'bg-button-background-error'],
  ] as const)('variant="%s" usa los tokens de su variante', (variant, token) => {
    render(<Button variant={variant}>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass(token)
  })

  it.each(['sm', 'md', 'lg'] as const)('size="%s" usa el relleno y la letra de su tamaño', (size) => {
    render(<Button size={size}>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass(
      `py-button-padding-y-${size}`,
      `px-button-padding-x-${size}`,
      `text-button-${size}`,
    )
  })

  it('size es md por defecto', () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass('py-button-padding-y-md', 'text-button-md')
  })

  it('iconStart e iconEnd salen a los lados del texto, ocultos al lector', () => {
    render(
      <Button iconStart={<IconPlus data-testid="start" />} iconEnd={<IconArrowRight data-testid="end" />}>
        Añadir
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Añadir' })
    const [first, , last] = Array.from(button.childNodes)
    expect(first).toContainElement(screen.getByTestId('start'))
    expect(last).toContainElement(screen.getByTestId('end'))
    expect(screen.getByTestId('start').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('end').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('sin children es un botón solo de icono: redondo y con el nombre del aria-label', () => {
    render(<Button size="lg" aria-label="Añadir cita" iconStart={<IconPlus />} />)
    const button = screen.getByRole('button', { name: 'Añadir cita' })
    // El relleno de los lados es el mismo que el de arriba y abajo.
    expect(button).toHaveClass('px-button-padding-y-lg')
    expect(button).not.toHaveClass('px-button-padding-x-lg')
    // La caja del icono es cuadrada y del alto de una línea de texto.
    expect(button.firstElementChild).toHaveClass('aspect-square', 'h-lh')
  })

  it('fullWidth ocupa todo el ancho; por defecto no', () => {
    const { rerender } = render(<Button>Guardar</Button>)
    expect(screen.getByRole('button')).not.toHaveClass('w-full')
    rerender(<Button fullWidth>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass('w-full')
  })

  it('onClick se llama al pulsarlo', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Guardar</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled lo desactiva: no llama a onClick', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Guardar
      </Button>,
    )
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('className se añade a sus clases y el resto de atributos llegan al <button>', () => {
    render(
      <Button className="mt-4" data-testid="guardar" name="accion">
        Guardar
      </Button>,
    )
    const button = screen.getByTestId('guardar')
    expect(button).toHaveClass('mt-4', 'bg-button-background-primary')
    expect(button).toHaveAttribute('name', 'accion')
  })
})
