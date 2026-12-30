import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Perfil from './perfil'

describe('Perfil', () => {
  it('guarda un correo válido', async () => {
    render(<Perfil />)
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(screen.getByText('Perfil guardado')).toBeInTheDocument()
  })

  it('da error con un correo sin punto o con espacios', async () => {
    render(<Perfil />)
    const email = screen.getByRole('textbox', { name: /Correo electrónico/ })
    for (const v of ['lucia@ejemplo', 'lu cia@ejemplo.com', '@ejemplo.com']) {
      await userEvent.clear(email)
      await userEvent.type(email, v)
      await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
      expect(email).toHaveAttribute('aria-invalid', 'true')
    }
  })

  it('enseña el error del correo al guardar y no guarda', async () => {
    render(<Perfil />)
    const email = screen.getByRole('textbox', { name: /Correo electrónico/ })
    await userEvent.clear(email)
    await userEvent.type(email, 'lucia')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveFocus()
    expect(screen.getByText(/Escribe un correo con @/)).toBeInTheDocument()
    expect(screen.queryByText('Perfil guardado')).not.toBeInTheDocument()
  })

  it('quita el error al corregir el correo y guarda', async () => {
    render(<Perfil />)
    const email = screen.getByRole('textbox', { name: /Correo electrónico/ })
    await userEvent.clear(email)
    await userEvent.tab()
    expect(screen.getByText('Escribe tu correo electrónico')).toBeInTheDocument()
    await userEvent.type(email, 'lucia@ejemplo.com')
    expect(email).not.toHaveAttribute('aria-invalid', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(screen.getByText('Perfil guardado')).toBeInTheDocument()
  })

  it('pide el nombre si se deja vacío', async () => {
    render(<Perfil />)
    const name = screen.getByRole('textbox', { name: /Nombre/ })
    await userEvent.clear(name)
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(name).toHaveFocus()
    expect(screen.getByText('Escribe tu nombre')).toBeInTheDocument()
  })
})
