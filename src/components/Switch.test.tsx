// Tests de lógica de Switch (contracts/switch.json): lo que hace cada prop y cada estado.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook (Switch.stories.tsx).
import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from '@/components'

const getSwitch = () => screen.getByRole('switch')

/** Un Switch con su estado, como se usa en una pantalla. */
function Controlado({ start = false }: { start?: boolean }) {
  const [checked, setChecked] = useState(start)
  return <Switch label="Recordatorios" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
}

describe('Switch', () => {
  it('es un interruptor (role switch) y label es su nombre', () => {
    render(<Switch label="Recordatorios" />)
    expect(getSwitch()).toHaveAccessibleName('Recordatorios')
    expect(screen.getByText('Recordatorios')).toBeVisible()
  })

  it('checked lo enseña activado o desactivado', () => {
    const { rerender } = render(<Switch label="Recordatorios" checked={false} onChange={() => {}} />)
    expect(getSwitch()).not.toBeChecked()
    rerender(<Switch label="Recordatorios" checked onChange={() => {}} />)
    expect(getSwitch()).toBeChecked()
  })

  it('un clic en el interruptor llama a onChange y lo cambia', async () => {
    render(<Controlado />)
    await userEvent.click(getSwitch())
    expect(getSwitch()).toBeChecked()
    await userEvent.click(getSwitch())
    expect(getSwitch()).not.toBeChecked()
  })

  it('un clic en el texto también lo cambia', async () => {
    render(<Controlado />)
    await userEvent.click(screen.getByText('Recordatorios'))
    expect(getSwitch()).toBeChecked()
  })

  it('la tecla Espacio lo cambia', async () => {
    render(<Controlado start />)
    getSwitch().focus()
    await userEvent.keyboard(' ')
    expect(getSwitch()).not.toBeChecked()
  })

  it('onChange recibe el nuevo valor', async () => {
    // El valor se lee en el momento del clic: después React vuelve a poner el de `checked`.
    const values: boolean[] = []
    const onChange = vi.fn((e: ChangeEvent<HTMLInputElement>) => values.push(e.target.checked))
    render(<Switch label="Recordatorios" checked={false} onChange={onChange} />)
    await userEvent.click(getSwitch())
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(values).toEqual([true])
  })

  it('disabled no deja cambiarlo y pone el texto en gris', async () => {
    const onChange = vi.fn()
    render(<Switch label="Recordatorios" checked={false} disabled onChange={onChange} />)
    expect(getSwitch()).toBeDisabled()
    await userEvent.click(getSwitch())
    await userEvent.click(screen.getByText('Recordatorios'))
    expect(onChange).not.toHaveBeenCalled()
    expect(getSwitch().closest('label')).toHaveClass('has-disabled:text-switch-label-text-neutral-disabled')
  })

  it('id usa el que se le da; si no, crea uno', () => {
    const { rerender } = render(<Switch label="Recordatorios" id="avisos" />)
    expect(getSwitch()).toHaveAttribute('id', 'avisos')
    rerender(<Switch label="Recordatorios" />)
    expect(getSwitch().id).not.toBe('')
  })

  it('className se añade al contenedor, sin quitar sus clases', () => {
    render(<Switch label="Recordatorios" className="mt-space-md" />)
    const root = getSwitch().closest('label')!
    expect(root).toHaveClass('mt-space-md', 'gap-switch-gap')
  })

  it('pasa al interruptor los demás atributos de HTML', () => {
    render(<Switch label="Recordatorios" name="recordatorios" aria-describedby="ayuda" />)
    expect(getSwitch()).toHaveAttribute('name', 'recordatorios')
    expect(getSwitch()).toHaveAttribute('aria-describedby', 'ayuda')
  })
})
