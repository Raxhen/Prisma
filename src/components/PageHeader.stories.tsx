import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { expectFocusRing } from '../stories/teclado'
import { IconCalendarEvent, IconMessageChatbot, IconTrash } from '@tabler/icons-react'
import { Badge, Button, PageHeader } from '@/components'

const meta = {
  title: 'Componentes/PageHeader',
  component: PageHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    heading: 'Asistente',
    description: 'Habla sobre cómo te sientes',
  },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

/** La cabecera del asistente, que puedes cambiar desde el panel de controles. */
export const Playground: Story = {
  args: {
    iconStart: <IconMessageChatbot />,
    action: <Badge variant="info">En pruebas</Badge>,
  },
}

/** Solo el título y la frase, sin icono ni acción. */
export const SoloTexto: Story = {}

/** Con una acción a la derecha: un Button pequeño, error porque borra algo. */
export const ConAccion: Story = {
  args: {
    heading: 'Mis citas',
    description: 'Las próximas revisiones y las que ya pasaron',
    iconStart: <IconCalendarEvent />,
    action: (
      <Button variant="error" size="sm" iconStart={<IconTrash />}>
        Borrar historial
      </Button>
    ),
  },
}

/**
 * Tab no se para en la cabecera: va directo al botón de action, que enseña el anillo doble.
 * El título es el h1 de la pantalla, y el icono está oculto al lector de pantalla.
 */
export const Teclado: Story = {
  args: ConAccion.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 1, name: 'Mis citas' })).toBeInTheDocument()
    await expect(canvasElement.querySelector('header [aria-hidden="true"] svg')).not.toBeNull()
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Borrar historial' })
    await expect(button).toHaveFocus()
    await expectFocusRing(button)
  },
}
