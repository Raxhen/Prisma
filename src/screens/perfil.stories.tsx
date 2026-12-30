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

/** La pantalla al abrirla, con el nombre y el correo de la persona. */
export const Pantalla: Story = {}

/**
 * Tab recorre la pantalla en orden: el nombre, el correo y el botón Guardar cambios.
 * En cada parada se ve el anillo de foco doble.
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
      // En los campos, el anillo se pinta en la caja que envuelve el campo (como en Input).
      await expectFocusRing(parada.tagName === 'INPUT' ? parada.parentElement! : parada)
    }
  },
}

/** Con un correo sin @, al pulsar Guardar sale el error y el foco vuelve al correo. */
export const CorreoNoValido: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const correo = canvas.getByRole('textbox', { name: 'Correo electrónico' })
    await userEvent.clear(correo)
    await userEvent.type(correo, 'lucia.ejemplo.com')
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))
    await expect(correo).toHaveAttribute('aria-invalid', 'true')
    await expect(correo).toHaveAccessibleDescription(
      expect.stringContaining('Escribe un correo con @, como nombre@ejemplo.com'),
    )
    await expect(correo).toHaveFocus()
    await expect(canvas.queryByRole('status')).toBeNull()
  },
}

/** Con los datos bien, al pulsar Guardar sale el aviso «Perfil guardado». */
export const Guardado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))
    await expect(await canvas.findByRole('status')).toHaveTextContent('Perfil guardado')
  },
}
