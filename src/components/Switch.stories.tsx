import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'
import type { SwitchProps } from './Switch'

/**
 * Interruptor para encender o apagar una opción, por ejemplo un recordatorio.
 * El cambio se aplica al momento, sin botón de guardar. Encendido usa
 * `emerald-700`, como el botón principal; apagado, `gray-500` (4,8:1 sobre blanco).
 */
const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  args: {
    label: 'Recordatorio de las 08:00',
    hint: 'Te avisamos para tomar el Omeprazol 20 mg',
    checked: true,
    size: 'md',
    disabled: false,
    hideLabel: false,
    onCheckedChange: () => {},
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    onCheckedChange: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
  // El interruptor guarda su valor en la historia para que se pueda pulsar.
  render: function Render(args: SwitchProps) {
    const [checked, setChecked] = useState(args.checked)
    return <Switch {...args} checked={checked} onCheckedChange={setChecked} />
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** Interruptor que puedes cambiar desde el panel de controles. */
export const Playground: Story = {}

export const Apagado: Story = { args: { checked: false } }

/** Los dos tamaños. */
export const Tamaños: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Switch {...args} size="sm" label="Pequeño" hint={undefined} />
      <Switch {...args} size="md" label="Mediano" hint={undefined} />
    </div>
  ),
}

/** Sin texto visible: el lector de pantalla sigue leyendo la etiqueta. */
export const SinTextoVisible: Story = { args: { hideLabel: true } }

/** Un texto largo en un hueco estrecho: baja de línea y el interruptor no se aplasta. */
export const TextoLargo: Story = {
  args: {
    label: 'Recordatorio de la segunda dosis de Amoxicilina/ácido clavulánico',
  },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
}

export const Desactivado: Story = { args: { disabled: true } }
