import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import Recordatorios from './recordatorios'

// La pantalla de los recordatorios de la medicación. Sus historias dejan que npm run checks
// pruebe su teclado y su accesibilidad, como las de los componentes.
const meta = {
  title: 'Pantallas/Recordatorios',
  component: Recordatorios,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Recordatorios>

export default meta
type Story = StoryObj<typeof meta>

/** La pantalla al abrirla: dos recordatorios activados y dos desactivados. */
export const Pantalla: Story = {}

/**
 * Tab recorre los cuatro interruptores en orden, de arriba abajo, con el anillo de foco
 * doble en cada uno. Espacio cambia el recordatorio, y un aviso lo confirma; con Tab se
 * llega a su botón de cerrar y Enter lo cierra.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paradas = [
      canvas.getByRole('switch', { name: 'Recordatorio a las 8:00, 16:00 y 0:00' }),
      canvas.getByRole('switch', { name: 'Recordatorio a las 7:30' }),
      canvas.getByRole('switch', { name: 'Recordatorio a las 9:00 y 21:00' }),
      canvas.getByRole('switch', { name: 'Recordatorio el domingo a las 10:00' }),
    ]
    for (const parada of paradas) {
      await userEvent.tab()
      await expect(parada).toHaveFocus()
      await expectFocusRing(parada)
    }

    const enalapril = paradas[2]
    await expect(enalapril).not.toBeChecked()
    await userEvent.tab({ shift: true })
    await expect(enalapril).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(enalapril).toBeChecked()
    await expect(
      canvas.getByText('Te avisaremos para tomar Enalapril 10 mg.'),
    ).toBeInTheDocument()

    await userEvent.keyboard(' ')
    await expect(enalapril).not.toBeChecked()
    await expect(
      canvas.getByText('Ya no te avisaremos para tomar Enalapril 10 mg.'),
    ).toBeInTheDocument()

    // El aviso va al final: después del último interruptor está su botón de cerrar.
    await userEvent.tab()
    await userEvent.tab()
    const close = canvas.getByRole('button', { name: 'Cerrar' })
    await expect(close).toHaveFocus()
    await expectFocusRing(close)
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByRole('button', { name: 'Cerrar' })).not.toBeInTheDocument()
  },
}
