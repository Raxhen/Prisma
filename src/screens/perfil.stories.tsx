import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import Perfil from './perfil'

// La pantalla para editar el perfil. Sus historias dejan que npm run checks pruebe su
// teclado y su accesibilidad, como las de los componentes.
const meta = {
  title: 'Pantallas/Editar perfil',
  component: Perfil,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Perfil>

export default meta
type Story = StoryObj<typeof meta>

/** La pantalla al abrirla, con los datos de la persona. */
export const Pantalla: Story = {}

/**
 * Con un correo sin @, al guardar sale el error debajo del campo, unido a él, y el foco
 * vuelve al campo para arreglarlo.
 */
export const EmailNoValido: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const email = canvas.getByRole('textbox', { name: 'Correo electrónico' })
    await userEvent.clear(email)
    await userEvent.type(email, 'lucia.ejemplo.com')
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAccessibleDescription('Escribe un correo con @, como nombre@ejemplo.com')
    await expect(email).toHaveFocus()
    await expect(canvas.queryByText('Perfil guardado')).not.toBeInTheDocument()
  },
}

/** Con los dos campos bien, al guardar sale el aviso de que se ha guardado. */
export const Guardado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))
    await expect(canvas.getByText('Perfil guardado')).toBeInTheDocument()
  },
}

/**
 * Tab recorre la pantalla en orden: el nombre, el correo y el botón Guardar cambios. En
 * cada parada se ve el anillo de foco doble. Enter en un campo envía el formulario.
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
      // En los campos, el anillo se pinta en la caja que los envuelve (como en Input).
      await expectFocusRing(parada.tagName === 'INPUT' ? parada.parentElement! : parada)
    }
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText('Perfil guardado')).toBeInTheDocument()
  },
}
