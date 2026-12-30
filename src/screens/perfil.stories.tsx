import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import Perfil from './perfil'

// La pantalla para editar el perfil. Sus historias dejan que npm run checks pruebe su
// teclado y su accesibilidad, como las de los componentes.
const meta = {
  title: 'Pantallas/Perfil',
  component: Perfil,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Perfil>

export default meta
type Story = StoryObj<typeof meta>

/** La pantalla al abrirla, con los datos guardados. */
export const Pantalla: Story = {}

/**
 * Tab recorre la pantalla en orden: el nombre, el correo y el botón Guardar cambios. En
 * cada parada se ve el anillo de foco doble (en los campos, en la caja que los envuelve).
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paradas = [
      canvas.getByRole('textbox', { name: 'Nombre' }),
      canvas.getByRole('textbox', { name: 'Correo electrónico' }),
      canvas.getByRole('button', { name: 'Guardar cambios' }),
    ]
    for (const parada of paradas) {
      await userEvent.tab()
      await expect(parada).toHaveFocus()
      await expectFocusRing(parada.tagName === 'INPUT' ? parada.parentElement! : parada)
    }
  },
}

/**
 * Con un correo sin @, al guardar sale el error debajo del campo, el campo queda marcado
 * como no válido y el foco vuelve a él. Al arreglarlo, el error desaparece y se guarda.
 */
export const CorreoNoValido: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const email = canvas.getByRole('textbox', { name: 'Correo electrónico' })
    await userEvent.clear(email)
    await userEvent.type(email, 'lucia.ejemplo.com')
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))

    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAccessibleDescription(
      expect.stringContaining('Escribe un correo con @, como nombre@ejemplo.com'),
    )
    await expect(email).toHaveFocus()
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument()

    await userEvent.clear(email)
    await userEvent.type(email, 'lucia@ejemplo.com')
    await expect(email).not.toHaveAttribute('aria-invalid', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('Perfil guardado')
  },
}
