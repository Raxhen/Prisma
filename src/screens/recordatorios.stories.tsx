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
 * Tab recorre los cuatro interruptores en orden, con el anillo de foco doble en cada uno.
 * Espacio cambia el que tiene el foco, el contador de la cabecera se pone al día y sale un
 * aviso que confirma el cambio.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const nombres = [
      'Recordatorio de Omeprazol 20 mg',
      'Recordatorio de Ibuprofeno 600 mg',
      'Recordatorio de Enalapril 10 mg',
      'Recordatorio de Vitamina D 25 000 UI',
    ]
    for (const nombre of nombres) {
      await userEvent.tab()
      const interruptor = canvas.getByRole('switch', { name: nombre })
      await expect(interruptor).toHaveFocus()
      await expectFocusRing(interruptor)
    }

    const enalapril = canvas.getByRole('switch', { name: 'Recordatorio de Enalapril 10 mg' })
    await expect(enalapril).not.toBeChecked()
    await userEvent.click(enalapril)
    await expect(enalapril).toBeChecked()
    await expect(canvas.getByText('3 de 4 activados')).toBeVisible()
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Recordatorio de Enalapril 10 mg activado.',
    )

    // Espacio, con el foco en el interruptor, lo vuelve a desactivar.
    enalapril.focus()
    await userEvent.keyboard(' ')
    await expect(enalapril).not.toBeChecked()
    await expect(canvas.getByText('2 de 4 activados')).toBeVisible()
  },
}
