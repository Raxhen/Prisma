import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Switch } from './Switch'

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: {
    label: 'Recordatorio de las 08:00',
    description: 'Te avisamos para tomar el Paracetamol',
    size: 'md',
    defaultChecked: true,
    disabled: false,
    hideLabel: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    checked: { control: false },
    onChange: { control: false },
  },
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
    <div className="flex flex-col gap-4">
      <Switch {...args} label="Encendido" description={undefined} defaultChecked />
      <Switch
        {...args}
        label="Apagado"
        description={undefined}
        defaultChecked={false}
      />
      <Switch {...args} label="Desactivado" description={undefined} disabled />
    </div>
  ),
}

/** Los dos tamaños. */
export const Tamaños: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Switch {...args} size="sm" label="Pequeño" />
      <Switch {...args} size="md" label="Mediano" />
    </div>
  ),
}

/** Controlado desde fuera: el texto de debajo cambia con el interruptor. */
export const Controlado: Story = {
  render: function Render(args) {
    const [on, setOn] = useState(true)
    return (
      <div className="flex flex-col gap-2">
        <Switch {...args} checked={on} onChange={setOn} />
        <p className="text-sm text-gray-600">
          Estado: {on ? 'activado' : 'desactivado'}
        </p>
      </div>
    )
  },
}
