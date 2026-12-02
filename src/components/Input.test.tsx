// Tests de lógica de Input (contracts/input.json): lo que hace cada prop y cada estado.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook (Input.stories.tsx).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { IconSearch } from '@tabler/icons-react'
import { Input } from '@/components'

const getField = () => screen.getByRole('textbox')

describe('Input', () => {
  it('label es el nombre del campo: queda unido a él', () => {
    render(<Input label="Correo" />)
    expect(screen.getByLabelText('Correo')).toBe(getField())
  })

  it('id usa el que se le da; si no, crea uno', () => {
    const { rerender } = render(<Input label="Correo" id="mi-campo" />)
    expect(getField()).toHaveAttribute('id', 'mi-campo')
    rerender(<Input label="Correo" />)
    expect(getField().id).not.toBe('')
  })

  it('hint sale debajo y queda unido al campo con aria-describedby', () => {
    render(<Input label="Correo" hint="Te enviaremos ahí el resumen" />)
    const hint = screen.getByText('Te enviaremos ahí el resumen')
    expect(getField()).toHaveAttribute('aria-describedby', hint.id)
    expect(getField()).toHaveAccessibleDescription('Te enviaremos ahí el resumen')
  })

  it('sin hint ni error no tiene aria-describedby', () => {
    render(<Input label="Correo" />)
    expect(getField()).not.toHaveAttribute('aria-describedby')
  })

  it('errorMessage lo marca como no válido, enseña el error y lo une al campo', () => {
    render(<Input label="Correo" errorMessage="Escribe un correo válido" />)
    const field = getField()
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Escribe un correo válido')
    expect(field.parentElement).toHaveClass('border-input-border-danger', 'focus-within:focus-ring-input-danger')
  })

  it('con error y hint, el error se lee primero', () => {
    render(<Input label="Correo" hint="Te enviaremos ahí el resumen" errorMessage="Escribe un correo válido" />)
    const [first, second] = getField().getAttribute('aria-describedby')!.split(' ')
    expect(document.getElementById(first)).toHaveTextContent('Escribe un correo válido')
    expect(document.getElementById(second)).toHaveTextContent('Te enviaremos ahí el resumen')
  })

  it('invalid sin errorMessage lo marca como no válido, sin texto de error', () => {
    render(<Input label="Correo" invalid />)
    expect(getField()).toHaveAttribute('aria-invalid', 'true')
    expect(getField()).not.toHaveAttribute('aria-describedby')
  })

  it('invalid={false} manda sobre errorMessage: ni error ni aria-invalid', () => {
    render(<Input label="Correo" invalid={false} errorMessage="Escribe un correo válido" />)
    expect(getField()).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByText('Escribe un correo válido')).toBeNull()
    expect(getField().parentElement).toHaveClass('border-input-border-neutral', 'focus-within:focus-ring-input-primary')
  })

  it('aria-describedby propio se suma al del error y la ayuda', () => {
    render(
      <>
        <p id="extra">Otra ayuda</p>
        <Input label="Correo" hint="Te enviaremos ahí el resumen" aria-describedby="extra" />
      </>,
    )
    expect(getField().getAttribute('aria-describedby')!.split(' ')).toContain('extra')
    expect(getField()).toHaveAccessibleDescription('Te enviaremos ahí el resumen Otra ayuda')
  })

  it('required: el campo es obligatorio y la etiqueta lleva un asterisco oculto al lector', () => {
    render(<Input label="Correo" required />)
    expect(getField()).toBeRequired()
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
    expect(getField()).toHaveAccessibleName('Correo')
  })

  it('sin required no hay asterisco', () => {
    render(<Input label="Correo" />)
    expect(screen.queryByText('*')).toBeNull()
  })

  it('disabled lo desactiva: no se puede escribir', async () => {
    const onChange = vi.fn()
    render(<Input label="Correo" disabled onChange={onChange} />)
    expect(getField()).toBeDisabled()
    await userEvent.type(getField(), 'hola')
    expect(onChange).not.toHaveBeenCalled()
    expect(getField()).toHaveValue('')
  })

  it('onChange se llama con cada letra que se escribe', async () => {
    const onChange = vi.fn()
    render(<Input label="Correo" onChange={onChange} />)
    await userEvent.type(getField(), 'hola')
    expect(onChange).toHaveBeenCalledTimes(4)
    expect(getField()).toHaveValue('hola')
  })

  it('value y placeholder llegan al campo', () => {
    render(<Input label="Correo" value="Hola" placeholder="Escribe aquí" onChange={() => {}} />)
    expect(getField()).toHaveValue('Hola')
    expect(getField()).toHaveAttribute('placeholder', 'Escribe aquí')
  })

  it.each(['sm', 'md', 'lg'] as const)('size="%s" usa el relleno y la letra de su tamaño', (size) => {
    render(<Input label="Correo" size={size} />)
    expect(getField()).toHaveClass(`py-input-padding-y-${size}`, `text-input-${size}`)
  })

  it('size es md por defecto', () => {
    render(<Input label="Correo" />)
    expect(getField()).toHaveClass('py-input-padding-y-md', 'text-input-md')
  })

  it('className va en el bloque que envuelve etiqueta, campo y textos', () => {
    const { container } = render(<Input label="Correo" className="mt-4" />)
    expect(container.firstElementChild).toHaveClass('mt-4', 'gap-input-gap')
    expect(container.firstElementChild).toContainElement(getField())
  })

  it('type llega al campo', () => {
    render(<Input label="Correo" type="email" />)
    expect(getField()).toHaveAttribute('type', 'email')
  })

  it('iconStart sale dentro de la caja, delante del campo y oculto al lector', () => {
    render(<Input label="Buscar" iconStart={<IconSearch data-testid="icono" />} />)
    const icon = screen.getByTestId('icono')
    expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(getField().parentElement).toContainElement(icon)
  })
})
