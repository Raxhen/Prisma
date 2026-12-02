// Tests de lógica de Dialog (contracts/dialog.json): lo que hace cada prop y el estado open.
// El foco atrapado dentro, la vuelta del foco y la accesibilidad se prueban en Storybook
// (Dialog.stories.tsx), en un navegador real. Aquí jsdom imita showModal() y close()
// (ver src/test/setup.ts).
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button, Dialog } from '@/components'
import type { DialogProps } from '@/components'

function renderDialog(props: Partial<DialogProps> = {}) {
  const onClose = vi.fn()
  const utils = render(
    <Dialog open onClose={onClose} heading="¿Borrar la nota?" {...props} />,
  )
  // El <dialog> cerrado está oculto, así que se busca con hidden: true.
  const dialog = screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement
  return { ...utils, dialog, onClose: (props.onClose as typeof onClose) ?? onClose }
}

afterEach(() => vi.restoreAllMocks())

describe('Dialog', () => {
  it('open abre el diálogo como modal (showModal)', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    const { dialog } = renderDialog()
    expect(showModal).toHaveBeenCalledTimes(1)
    expect(dialog).toHaveAttribute('open')
  })

  it('con open={false} no se abre', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    const { dialog } = renderDialog({ open: false })
    expect(showModal).not.toHaveBeenCalled()
    expect(dialog).not.toHaveAttribute('open')
  })

  it('al pasar open de true a false se cierra y avisa con onClose', () => {
    const onClose = vi.fn()
    const { dialog, rerender } = renderDialog({ onClose })
    rerender(<Dialog open={false} onClose={onClose} heading="¿Borrar la nota?" />)
    expect(dialog).not.toHaveAttribute('open')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('volver a pintarlo abierto no lo abre otra vez', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    const onClose = vi.fn()
    const { rerender } = renderDialog({ onClose })
    rerender(<Dialog open onClose={onClose} heading="Otro encabezado" />)
    expect(showModal).toHaveBeenCalledTimes(1)
  })

  it('heading es un h2 y da nombre al diálogo', () => {
    const { dialog } = renderDialog()
    const heading = screen.getByRole('heading', { level: 2, name: '¿Borrar la nota?' })
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id)
    expect(dialog).toHaveAccessibleName('¿Borrar la nota?')
  })

  it('description sale debajo del encabezado y describe el diálogo', () => {
    const { dialog } = renderDialog({ description: 'No se podrá recuperar.' })
    expect(dialog).toHaveAccessibleDescription('No se podrá recuperar.')
  })

  it('sin description no tiene aria-describedby', () => {
    const { dialog } = renderDialog()
    expect(dialog).not.toHaveAttribute('aria-describedby')
  })

  it('children va entre la cabecera y el pie', () => {
    renderDialog({ children: <p>Contenido</p>, footer: <Button>Aceptar</Button> })
    const content = screen.getByText('Contenido')
    const footerButton = screen.getByRole('button', { name: 'Aceptar' })
    expect(content.compareDocumentPosition(footerButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('footer pinta los botones del pie, alineados a la derecha', () => {
    renderDialog({ footer: <Button>Aceptar</Button> })
    expect(screen.getByRole('button', { name: 'Aceptar' }).parentElement).toHaveClass('justify-end')
  })

  it('sin footer no hay pie', () => {
    const { dialog } = renderDialog()
    expect(dialog.querySelector('.justify-end')).toBeNull()
  })

  it('el botón Cerrar llama a onClose', async () => {
    const { onClose } = renderDialog()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Esc cierra el diálogo y llama a onClose una sola vez', () => {
    const { dialog, onClose } = renderDialog()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(dialog).not.toHaveAttribute('open')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('otras teclas no lo cierran', () => {
    const { dialog, onClose } = renderDialog()
    fireEvent.keyDown(dialog, { key: 'Enter' })
    expect(dialog).toHaveAttribute('open')
    expect(onClose).not.toHaveBeenCalled()
  })

  describe('clic', () => {
    // jsdom no calcula tamaños: el diálogo ocupa de 100 a 300 en los dos ejes.
    const box = { left: 100, right: 300, top: 100, bottom: 300 } as DOMRect

    it('un clic fuera del diálogo (en la capa de detrás) llama a onClose', () => {
      const { dialog, onClose } = renderDialog()
      vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(box)
      fireEvent.click(dialog, { clientX: 20, clientY: 20 })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('un clic dentro del diálogo no lo cierra', () => {
      const { dialog, onClose } = renderDialog({ children: <p>Contenido</p> })
      vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(box)
      fireEvent.click(dialog, { clientX: 200, clientY: 200 })
      fireEvent.click(screen.getByText('Contenido'), { clientX: 200, clientY: 200 })
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  it('className se añade a sus clases', () => {
    const { dialog } = renderDialog({ className: 'max-w-xl' })
    expect(dialog).toHaveClass('max-w-xl', 'bg-dialog-background-neutral')
  })
})
