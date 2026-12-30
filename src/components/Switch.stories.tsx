import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'
import type { SwitchProps } from './Switch'

// El Switch necesita que alguien guarde si está activado. Este envoltorio lo
// hace para que en Storybook se pueda pulsar y ver el cambio.
function Interactive(args: SwitchProps) {
  const [checked, setChecked] = useState(args.checked)
  return (
    <Switch
      {...args}
      checked={checked}
      onChange={(value) => {
        setChecked(value)
        args.onChange(value)
      }}
    />
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: {
    label: 'Recordatorio de medicación',
    checked: true,
    disabled: false,
    hideLabel: false,
    onChange: () => {},
  },
  render: (args) => <Interactive {...args} />,
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** Interruptor que puedes cambiar desde el panel de controles. */
export const Playground: Story = {}

/** Con una explicación corta debajo del texto. */
export const ConDescripcion: Story = {
  args: {
    label: 'Avisos en el móvil',
    description: 'Te avisaremos 10 minutos antes de cada toma.',
  },
}

/** Activado y desactivado. */
export const Estados: Story = {
  render: (args) => (
    <div className="flex flex-col gap-6">
      <Interactive {...args} label="Activado" checked />
      <Interactive {...args} label="Desactivado" checked={false} />
    </div>
  ),
}

/** No se puede cambiar. */
export const Desactivado: Story = {
  args: { disabled: true, label: 'Recordatorio bloqueado por tu médico' },
}

/** Sin texto visible: solo para cuando el contexto ya dice qué controla. */
export const SinTextoVisible: Story = {
  args: { hideLabel: true, label: 'Recordatorio de Ibuprofeno a las 08:00' },
}
