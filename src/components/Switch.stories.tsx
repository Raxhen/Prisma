import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent, within } from 'storybook/test'
import { Switch } from '@/components'
import { expectFocusRing } from '../stories/teclado'

/** Un Switch con su estado y otro desactivado, como se usan en una pantalla. */
function ConEstado() {
  const [checked, setChecked] = useState(false)
  return (
    <div className="flex flex-col">
      <Switch label="Recordatorios de la medicación" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      <Switch label="Avisos por SMS" checked={false} disabled onChange={() => {}} />
    </div>
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: {
    label: 'Recordatorios de la medicación',
    checked: false,
    disabled: false,
  },
  argTypes: {
    onChange: { control: false },
  },
  // Al pulsarlo, guarda el nuevo valor en los controles, para que el interruptor cambie
  // igual que en una pantalla real.
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return <Switch {...args} onChange={(e) => updateArgs({ checked: e.target.checked })} />
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** Interruptor que puedes cambiar con un clic, con la tecla Espacio o desde el panel de controles. */
export const Playground: Story = {}

/** Activado: la opción está en marcha. */
export const Activado: Story = {
  args: { checked: true },
}

/** Desactivado (disabled), apagado y encendido: no se puede cambiar y Tab se lo salta. */
export const Desactivado: Story = {
  render: () => (
    <div className="flex flex-col">
      <Switch label="Avisos por SMS" checked={false} disabled onChange={() => {}} />
      <Switch label="Compartir datos con tu médico" checked disabled onChange={() => {}} />
    </div>
  ),
}

/**
 * Prueba de teclado: llega con Tab, comprueba que se ve el anillo de foco doble,
 * lo activa y lo desactiva con la tecla Espacio, y comprueba que Tab se salta el desactivado.
 */
export const Teclado: Story = {
  render: () => <ConEstado />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const reminders = canvas.getByRole('switch', { name: 'Recordatorios de la medicación' })
    await userEvent.tab()
    await expect(reminders).toHaveFocus()
    await expectFocusRing(reminders)
    await userEvent.keyboard(' ')
    await expect(reminders).toBeChecked()
    await userEvent.keyboard(' ')
    await expect(reminders).not.toBeChecked()
    await userEvent.tab()
    await expect(canvas.getByRole('switch', { name: 'Avisos por SMS' })).not.toHaveFocus()
  },
}
