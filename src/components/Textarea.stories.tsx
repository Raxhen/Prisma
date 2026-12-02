import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Textarea } from '@/components'
import { expectFocusRing } from '../stories/teclado'

const meta = {
  title: 'Componentes/Textarea',
  component: Textarea,
  args: {
    label: 'Notas de la consulta',
    placeholder: 'Escribe aquí lo que te ha dicho el médico…',
    size: 'md',
    rows: 4,
    disabled: false,
    required: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

/** Área de texto que puedes cambiar desde el panel de controles. */
export const Playground: Story = {}

export const ConAyuda: Story = {
  args: {
    label: '¿Cómo te sientes hoy?',
    hint: 'Solo lo verás tú y el asistente.',
    required: true,
  },
}

export const ConError: Story = {
  args: {
    label: 'Motivo de la consulta',
    defaultValue: 'Revisión',
    errorMessage: 'Cuéntalo con al menos 20 caracteres.',
  },
}

/** Los tres tamaños. */
export const Tamaños: Story = {
  render: (args) => (
    <div className="flex flex-col gap-space-lg">
      <Textarea {...args} size="sm" label="Pequeño" rows={2} />
      <Textarea {...args} size="md" label="Mediano" rows={2} />
      <Textarea {...args} size="lg" label="Grande" rows={2} />
    </div>
  ),
}

export const Desactivado: Story = {
  args: { defaultValue: 'Tomar con comida.', disabled: true },
}

/**
 * Prueba de teclado: recorre las áreas de texto con Tab, comprueba el anillo de foco
 * doble, escribe varias líneas (Enter no envía nada) y se salta la desactivada.
 */
export const Teclado: Story = {
  render: () => (
    <div className="flex flex-col gap-space-lg">
      <Textarea label="Notas de la consulta" rows={3} />
      <Textarea label="Motivo" errorMessage="Este campo es obligatorio." rows={2} />
      <Textarea label="Notas anteriores" defaultValue="Revisión anual." disabled rows={2} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    const notes = canvas.getByRole('textbox', { name: 'Notas de la consulta' })
    await expect(notes).toHaveFocus()
    await expectFocusRing(notes)
    await userEvent.keyboard('Dolor de cabeza{Enter}Ibuprofeno 600 mg')
    await expect(notes).toHaveValue('Dolor de cabeza\nIbuprofeno 600 mg')
    await userEvent.tab()
    const reason = canvas.getByRole('textbox', { name: 'Motivo' })
    await expect(reason).toHaveFocus()
    await expect(reason).toHaveAttribute('aria-invalid', 'true')
    await expectFocusRing(reason)
    await userEvent.tab()
    await expect(canvas.getByRole('textbox', { name: 'Notas anteriores' })).not.toHaveFocus()
  },
}
