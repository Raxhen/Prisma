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

/** La pantalla al abrirla: dos recordatorios activados y uno desactivado. */
export const Pantalla: Story = {}

/**
 * Tab recorre los tres interruptores en el orden en que se leen, y en cada uno se ve el
 * anillo de foco doble. Espacio activa o desactiva el que tiene el foco, y un aviso lo
 * confirma.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paradas = [
      canvas.getByRole('switch', { name: 'Recordatorios del ibuprofeno' }),
      canvas.getByRole('switch', { name: 'Recordatorios del omeprazol' }),
      canvas.getByRole('switch', { name: 'Recordatorios de la vitamina D' }),
    ]
    for (const parada of paradas) {
      await userEvent.tab()
      await expect(parada).toHaveFocus()
      await expectFocusRing(parada)
    }

    const vitamina = paradas[2]
    await expect(vitamina).not.toBeChecked()
    await userEvent.keyboard(' ')
    await expect(vitamina).toBeChecked()
    await expect(
      await canvas.findByText('Recordatorios de la vitamina D activados'),
    ).toBeInTheDocument()
  },
}
