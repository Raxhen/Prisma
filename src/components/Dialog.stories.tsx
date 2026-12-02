import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { IconTrash } from '@tabler/icons-react'
import { Button } from './Button'
import { Dialog } from './Dialog'
import type { DialogProps } from './Dialog'
import { expectFocusRing } from '../stories/teclado'

/** Un botón que abre el diálogo, como se usa en una pantalla. */
function ConBoton(props: Omit<DialogProps, 'open' | 'onClose'> & { startOpen?: boolean }) {
  const { startOpen = false, ...dialog } = props
  const [open, setOpen] = useState(startOpen)
  return (
    <>
      <Button variant="error" iconStart={<IconTrash />} onClick={() => setOpen(true)}>
        Borrar nota
      </Button>
      <Dialog
        {...dialog}
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button variant="error" onClick={() => setOpen(false)}>
              Borrar
            </Button>
          </>
        }
      />
    </>
  )
}

const meta = {
  title: 'Componentes/Dialog',
  component: Dialog,
  args: {
    open: false,
    onClose: () => {},
    heading: '¿Borrar la nota?',
    description: 'La nota de la consulta del 24 de noviembre se borrará y no se podrá recuperar.',
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

/** Pulsa el botón para abrir el diálogo. Se cierra con el botón de cerrar, con Esc o con un clic fuera. */
export const Playground: Story = {
  render: (args) => <ConBoton heading={args.heading} description={args.description} />,
}

/** El diálogo ya abierto, con un contenido. */
export const Abierto: Story = {
  render: (args) => (
    <ConBoton heading={args.heading} description={args.description} startOpen>
      <p className="text-text-neutral">Esta acción no borra la cita, solo la nota.</p>
    </ConBoton>
  ),
}

/**
 * Prueba de teclado: abre el diálogo con Enter, comprueba que el foco está dentro y se
 * ve el anillo doble, que Tab no sale del diálogo, y que Esc lo cierra y devuelve el
 * foco al botón que lo abrió.
 */
export const Teclado: Story = {
  render: (args) => <ConBoton heading={args.heading} description={args.description} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body)
    const opener = within(canvasElement).getByRole('button', { name: 'Borrar nota' })
    await userEvent.tab()
    await expect(opener).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const dialog = await canvas.findByRole('dialog', { name: '¿Borrar la nota?' })
    await expect(dialog).toHaveAttribute('open')
    // El navegador lleva el foco al primer elemento del diálogo: el botón de cerrar.
    const close = within(dialog).getByRole('button', { name: 'Cerrar' })
    await expect(close).toHaveFocus()
    await userEvent.tab()
    await expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toHaveFocus()
    await expectFocusRing(within(dialog).getByRole('button', { name: 'Cancelar' }))
    await userEvent.tab()
    await expect(within(dialog).getByRole('button', { name: 'Borrar' })).toHaveFocus()
    await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect(dialog).not.toHaveAttribute('open')
    await expect(opener).toHaveFocus()
  },
}
