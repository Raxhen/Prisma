// Tests de lógica de Textarea (contracts/textarea.json): lo que hace cada prop y cada estado.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook (Textarea.stories.tsx).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Textarea } from '@/components'

const getField = () => screen.getByRole('textbox')

describe('Textarea', () => {
  it('label es el nombre del campo: queda unido a él', () => {
    render(<Textarea label="Nota" />)
    expect(screen.getByLabelText('Nota')).toBe(getField())
  })

  it('id usa el que se le da; si no, crea uno', () => {
    const { rerender } = render(<Textarea label="Nota" id="mi-campo" />)
    expect(getField()).toHaveAttribute('id', 'mi-campo')
    rerender(<Textarea label="Nota" />)
    expect(getField().id).not.toBe('')
  })

  it('hint sale debajo y queda unido al campo con aria-describedby', () => {
    render(<Textarea label="Nota" hint="Solo la verás tú" />)
    const hint = screen.getByText('Solo la verás tú')
    expect(getField()).toHaveAttribute('aria-describedby', hint.id)
    expect(getField()).toHaveAccessibleDescription('Solo la verás tú')
  })

  it('sin hint ni error no tiene aria-describedby', () => {
    render(<Textarea label="Nota" />)
    expect(getField()).not.toHaveAttribute('aria-describedby')
  })

  it('errorMessage lo marca como no válido, enseña el error y lo une al campo', () => {
    render(<Textarea label="Nota" errorMessage="La nota no puede estar vacía" />)
    const field = getField()
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('La nota no puede estar vacía')
    expect(field).toHaveClass('border-textarea-border-danger', 'focus:focus-ring-textarea-danger')
  })

  it('con error y hint, el error se lee primero', () => {
    render(<Textarea label="Nota" hint="Solo la verás tú" errorMessage="La nota no puede estar vacía" />)
    const [first, second] = getField().getAttribute('aria-describedby')!.split(' ')
    expect(document.getElementById(first)).toHaveTextContent('La nota no puede estar vacía')
    expect(document.getElementById(second)).toHaveTextContent('Solo la verás tú')
  })

  it('invalid sin errorMessage lo marca como no válido, sin texto de error', () => {
    render(<Textarea label="Nota" invalid />)
    expect(getField()).toHaveAttribute('aria-invalid', 'true')
    expect(getField()).not.toHaveAttribute('aria-describedby')
  })

  it('invalid={false} manda sobre errorMessage: ni error ni aria-invalid', () => {
    render(<Textarea label="Nota" invalid={false} errorMessage="La nota no puede estar vacía" />)
    expect(getField()).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByText('La nota no puede estar vacía')).toBeNull()
    expect(getField()).toHaveClass('border-textarea-border-neutral', 'focus:focus-ring-textarea-primary')
  })

  it('aria-describedby propio se suma al del error y la ayuda', () => {
    render(
      <>
        <p id="extra">Otra ayuda</p>
        <Textarea label="Nota" hint="Solo la verás tú" aria-describedby="extra" />
      </>,
    )
    expect(getField().getAttribute('aria-describedby')!.split(' ')).toContain('extra')
    expect(getField()).toHaveAccessibleDescription('Solo la verás tú Otra ayuda')
  })

  it('required: el campo es obligatorio y la etiqueta lleva un asterisco oculto al lector', () => {
    render(<Textarea label="Nota" required />)
    expect(getField()).toBeRequired()
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
    expect(getField()).toHaveAccessibleName('Nota')
  })

  it('sin required no hay asterisco', () => {
    render(<Textarea label="Nota" />)
    expect(screen.queryByText('*')).toBeNull()
  })

  it('disabled lo desactiva: no se puede escribir', async () => {
    const onChange = vi.fn()
    render(<Textarea label="Nota" disabled onChange={onChange} />)
    expect(getField()).toBeDisabled()
    await userEvent.type(getField(), 'hola')
    expect(onChange).not.toHaveBeenCalled()
    expect(getField()).toHaveValue('')
  })

  it('onChange se llama con cada letra que se escribe', async () => {
    const onChange = vi.fn()
    render(<Textarea label="Nota" onChange={onChange} />)
    await userEvent.type(getField(), 'hola')
    expect(onChange).toHaveBeenCalledTimes(4)
    expect(getField()).toHaveValue('hola')
  })

  it('value y placeholder llegan al campo', () => {
    render(<Textarea label="Nota" value="Hola" placeholder="Escribe aquí" onChange={() => {}} />)
    expect(getField()).toHaveValue('Hola')
    expect(getField()).toHaveAttribute('placeholder', 'Escribe aquí')
  })

  it.each(['sm', 'md', 'lg'] as const)('size="%s" usa el relleno y la letra de su tamaño', (size) => {
    render(<Textarea label="Nota" size={size} />)
    expect(getField()).toHaveClass(`py-textarea-padding-y-${size}`, `text-textarea-${size}`)
  })

  it('size es md por defecto', () => {
    render(<Textarea label="Nota" />)
    expect(getField()).toHaveClass('py-textarea-padding-y-md', 'text-textarea-md')
  })

  it('className va en el bloque que envuelve etiqueta, campo y textos', () => {
    const { container } = render(<Textarea label="Nota" className="mt-4" />)
    expect(container.firstElementChild).toHaveClass('mt-4', 'gap-textarea-gap')
    expect(container.firstElementChild).toContainElement(getField())
  })

  it('rows es 4 por defecto y se puede cambiar', () => {
    const { rerender } = render(<Textarea label="Nota" />)
    expect(getField()).toHaveAttribute('rows', '4')
    rerender(<Textarea label="Nota" rows={8} />)
    expect(getField()).toHaveAttribute('rows', '8')
  })

  it('maxLength limita lo que se puede escribir', async () => {
    render(<Textarea label="Nota" maxLength={5} />)
    await userEvent.type(getField(), 'demasiado')
    expect(getField()).toHaveValue('demas')
  })

  it('es un área de texto que solo crece hacia abajo', () => {
    render(<Textarea label="Nota" />)
    expect(getField().tagName).toBe('TEXTAREA')
    expect(getField()).toHaveClass('resize-y')
  })
})
