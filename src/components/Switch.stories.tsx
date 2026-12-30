import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'
import type { SwitchProps } from './Switch'

// El Switch necesita que alguien guarde si está encendido o apagado.
// Este envoltorio lo hace para poder probarlo en Storybook.
function SwitchConEstado(props: SwitchProps) {
  const [checked, setChecked] = useState(props.checked)
  return (
    <Switch
      {...props}
      checked={checked}
      onChange={(value) => {
        setChecked(value)
        props.onChange(value)
      }}
    />
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: {
    label: 'Recordatorio activo',
    description: 'Te avisaremos a la hora de cada toma.',
    checked: true,
    size: 'md',
    disabled: false,
    hideLabel: false,
    onChange: () => {},
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'lg'] },
  },
  render: (args) => <SwitchConEstado key={String(args.checked)} {...args} />,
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

/** Encendido y apagado. */
export const Estados: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <SwitchConEstado {...args} label="Encendido" checked />
      <SwitchConEstado {...args} label="Apagado" checked={false} />
    </div>
  ),
}

/** Los dos tamaños. */
export const Tamaños: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <SwitchConEstado {...args} label="Mediano" size="md" />
      <SwitchConEstado {...args} label="Grande" size="lg" />
    </div>
  ),
}

/** Desactivado: se ve, pero no se puede cambiar. */
export const Desactivado: Story = {
  args: { disabled: true },
}

/** Sin etiqueta visible. El lector de pantalla sigue leyendo la etiqueta. */
export const SinEtiquetaVisible: Story = {
  args: { hideLabel: true, description: undefined },
}
