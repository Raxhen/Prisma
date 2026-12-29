import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import Antes from './antes'

// La pantalla del asistente, que se hizo antes de las reglas (docs/audit.md, sección 5, la
// revisa tal como estaba en el commit 7807f1e). Sus historias dejan que npm run checks pruebe su teclado y su accesibilidad, como las de
// los componentes.
const meta = {
  title: 'Pantallas/Asistente (antes)',
  component: Antes,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Antes>

export default meta
type Story = StoryObj<typeof meta>

/** La pantalla al abrirla, sin mensajes. */
export const Pantalla: Story = {}

/**
 * Tab recorre la pantalla en orden: el historial de mensajes, las tres sugerencias y el
 * campo del mensaje. El botón Enviar está desactivado mientras el campo está vacío, así
 * que Tab no se para en él. En cada parada se ve el anillo de foco doble.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paradas = [
      canvas.getByRole('log', { name: 'Historial de mensajes' }),
      canvas.getByRole('button', { name: 'Hoy me siento sin energía' }),
      canvas.getByRole('button', { name: '¿Cuándo es mi próxima revisión?' }),
      canvas.getByRole('button', { name: 'Ayúdame a recordar mi medicación' }),
      canvas.getByRole('textbox', { name: 'Mensaje' }),
    ]
    for (const parada of paradas) {
      await userEvent.tab()
      await expect(parada).toHaveFocus()
      // En el campo del mensaje, el anillo se pinta en la caja que lo envuelve (como en Input).
      await expectFocusRing(parada.tagName === 'INPUT' ? parada.parentElement! : parada)
    }
    await expect(canvas.getByRole('button', { name: 'Enviar' })).toBeDisabled()
  },
}
