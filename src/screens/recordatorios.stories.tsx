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

/** La pantalla al abrirla, con los avisos de la metformina y el enalapril activados. */
export const Pantalla: Story = {}

/**
 * Tab recorre los cinco interruptores en orden de lectura, de arriba abajo, y en cada
 * uno se ve el anillo de foco doble. Espacio activa o desactiva el aviso, y sale un
 * aviso (Toast) que lo confirma, con su botón de cerrar.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const switches = canvas.getAllByRole('switch')
    await expect(switches).toHaveLength(5)
    for (const s of switches) {
      await userEvent.tab()
      await expect(s).toHaveFocus()
      await expectFocusRing(s)
    }

    const ibuprofeno = canvas.getByRole('switch', { name: 'Aviso de las 16:00' })
    await expect(ibuprofeno).not.toBeChecked()
    await userEvent.keyboard(' ')
    await expect(ibuprofeno).toBeChecked()
    await expect(await canvas.findByRole('status')).toHaveTextContent(
      'Aviso de las 16:00 de Ibuprofeno 600 mg activado',
    )

    await userEvent.keyboard(' ')
    await expect(ibuprofeno).not.toBeChecked()
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Aviso de las 16:00 de Ibuprofeno 600 mg desactivado',
    )
  },
}
