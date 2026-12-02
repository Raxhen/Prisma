import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from './Button'
import { Toast } from './Toast'
import { expectFocusRing } from '../stories/teclado'

const meta = {
  title: 'Componentes/Toast',
  component: Toast,
  args: {
    children: 'La nota de la consulta se ha guardado.',
    variant: 'success',
    duration: null,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warning', 'error'] },
  },
} satisfies Meta<typeof Toast>

export default meta
type Story = StoryObj<typeof meta>

/** Aviso que puedes cambiar desde el panel de controles. */
export const Playground: Story = {}

/** Las cinco variantes. Ninguna se cierra sola aquí (duration: null). */
export const Variantes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-space-md">
      <Toast {...args} variant="neutral">Tienes una cita mañana a las 10:30.</Toast>
      <Toast {...args} variant="info">Hay una versión nueva de tus análisis.</Toast>
      <Toast {...args} variant="success" heading="Guardado">
        La nota de la consulta se ha guardado.
      </Toast>
      <Toast {...args} variant="warning">Te quedan 3 comprimidos de ibuprofeno.</Toast>
      <Toast {...args} variant="error" heading="No se ha podido enviar" onClose={() => {}}>
        Revisa tu conexión y vuelve a intentarlo.
      </Toast>
    </div>
  ),
}

/** Un aviso que aparece al pulsar el botón y se cierra solo a los 5 segundos (o con su botón). */
function ConCierreAutomatico() {
  const [visible, setVisible] = useState(false)
  return (
    <div className="flex flex-col items-start gap-space-md">
      <Button onClick={() => setVisible(true)}>Guardar nota</Button>
      {visible && (
        <Toast variant="success" onClose={() => setVisible(false)}>
          La nota de la consulta se ha guardado.
        </Toast>
      )}
    </div>
  )
}

export const CierreAutomatico: Story = {
  render: () => <ConCierreAutomatico />,
}

/**
 * Prueba de teclado: el aviso no se lleva el foco; con Tab se llega a su botón de
 * cerrar, se ve el anillo doble, y Enter lo cierra.
 */
export const Teclado: Story = {
  args: { onClose: fn(), variant: 'error', heading: 'No se ha podido enviar', children: 'Revisa tu conexión.' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toBeInTheDocument()
    await userEvent.tab()
    const close = canvas.getByRole('button', { name: 'Cerrar' })
    await expect(close).toHaveFocus()
    await expectFocusRing(close)
    await userEvent.keyboard('{Enter}')
    await expect(args.onClose).toHaveBeenCalledTimes(1)
  },
}
