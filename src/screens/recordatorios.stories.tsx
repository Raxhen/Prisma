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
 * doble en cada uno. Espacio activa o desactiva el recordatorio y sale un aviso que lo
 * confirma.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paradas = [
      canvas.getByRole('switch', { name: 'Avisos a las 8:00, a las 16:00 y a las 0:00' }),
      canvas.getByRole('switch', { name: 'Aviso a las 7:30' }),
      canvas.getByRole('switch', { name: 'Avisos a las 9:00 y a las 21:00' }),
      canvas.getByRole('switch', { name: 'Aviso el día 1 a las 10:00' }),
    ]
    for (const parada of paradas) {
      await userEvent.tab()
      await expect(parada).toHaveFocus()
      await expectFocusRing(parada)
    }

    const enalapril = paradas[2]
    enalapril.focus()
    await expect(enalapril).not.toBeChecked()
    await userEvent.keyboard(' ')
    await expect(enalapril).toBeChecked()
    await expect(await canvas.findByRole('status')).toHaveTextContent(
      'Recordatorios de Enalapril 10 mg activados',
    )
    await userEvent.keyboard(' ')
    await expect(enalapril).not.toBeChecked()
    await expect(await canvas.findByRole('status')).toHaveTextContent(
      'Recordatorios de Enalapril 10 mg desactivados',
    )
  },
}
