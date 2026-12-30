import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'
import type { SwitchProps } from './Switch'

/**
 * Interruptor para encender o apagar algo al momento, sin botón de guardar.
 * Apagado es gris (`gray-500`, 4,8:1 sobre blanco) y encendido es verde
 * (`emerald-700`). Se anuncia como interruptor en los lectores de pantalla.
 */
const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: {
    label: 'Recordatorio de las 9:00',
    description: 'Paracetamol 1 g',
    checked: true,
    size: 'md',
    disabled: false,
    hideLabel: false,
    onChange: () => {},
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    onChange: { control: false },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

// Guarda el valor para que el interruptor cambie al pulsarlo.
function Controlled(props: SwitchProps) {
  const [checked, setChecked] = useState(props.checked)
  return <Switch {...props} checked={checked} onChange={setChecked} />
}

/** Interruptor que puedes cambiar desde el panel de controles. */
export const Playground: Story = {
  render: (args) => <Controlled key={String(args.checked)} {...args} />,
}

/** Encendido y apagado. */
export const Estados: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4">
      <Controlled {...args} label="Encendido" description={undefined} checked />
      <Controlled
        {...args}
        label="Apagado"
        description={undefined}
        checked={false}
      />
      <Controlled
        {...args}
        label="Desactivado"
        description="No se puede cambiar"
        disabled
      />
    </div>
  ),
}

/** Los dos tamaños. */
export const Tamaños: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4">
      <Controlled {...args} size="sm" label="Pequeño" />
      <Controlled {...args} size="md" label="Mediano" />
    </div>
  ),
}
