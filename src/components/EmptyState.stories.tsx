import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import { IconCalendarEvent, IconSparkles } from '@tabler/icons-react'
import { Button, EmptyState } from '@/components'

const meta = {
  title: 'Componentes/EmptyState',
  component: EmptyState,
  args: {
    heading: '¿En qué te ayudo hoy?',
    description: 'Cuéntame cómo te sientes o pregúntame por tus citas y tu medicación.',
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

const suggestions = ['Hoy me siento sin energía', '¿Cuándo es mi próxima revisión?', 'Ayúdame a recordar mi medicación']

/** El estado vacío del asistente, con sugerencias para empezar. */
export const Playground: Story = {
  args: {
    iconStart: <IconSparkles />,
    footer: suggestions.map((s) => (
      <Button key={s} variant="secondary">
        {s}
      </Button>
    )),
  },
}

/** Solo el título y la frase, sin icono ni botones. */
export const SoloTexto: Story = {
  args: {
    heading: 'Todavía no tienes citas',
    description: 'Cuando pidas una, la verás aquí.',
  },
}

/** Con un icono y un solo botón. */
export const ConUnBoton: Story = {
  args: {
    heading: 'Todavía no tienes citas',
    description: 'Pide la primera y la verás aquí.',
    iconStart: <IconCalendarEvent />,
    footer: <Button>Pedir cita</Button>,
  },
}

/** Tab no se para en el estado vacío: recorre los botones del footer, con el anillo doble. */
export const Teclado: Story = {
  args: Playground.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 2, name: '¿En qué te ayudo hoy?' })).toBeInTheDocument()
    for (const name of suggestions) {
      await userEvent.tab()
      const button = canvas.getByRole('button', { name })
      await expect(button).toHaveFocus()
      await expectFocusRing(button)
    }
  },
}
