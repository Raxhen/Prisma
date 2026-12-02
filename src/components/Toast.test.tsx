// Tests de lógica de Toast (contracts/toast.json): lo que hace cada prop y cada estado.
// El teclado y la accesibilidad se prueban en Storybook (Toast.stories.tsx).
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toast } from '@/components'

describe('Toast', () => {
  it('children es el texto del aviso y heading el encabezado, encima', () => {
    render(<Toast heading="Cita guardada">Te esperamos el lunes a las 10:00.</Toast>)
    const heading = screen.getByText('Cita guardada')
    const message = screen.getByText('Te esperamos el lunes a las 10:00.')
    expect(heading.compareDocumentPosition(message) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(message).toHaveClass('mt-toast-message-margin-top')
  })

  it('sin heading, el texto no deja hueco arriba', () => {
    render(<Toast>Cita guardada</Toast>)
    expect(screen.getByText('Cita guardada')).not.toHaveClass('mt-toast-message-margin-top')
  })

  it('variant es neutral por defecto', () => {
    render(<Toast>Aviso</Toast>)
    expect(screen.getByRole('status')).toHaveClass('bg-toast-background-neutral')
  })

  it.each([
    ['neutral', 'status', 'bell'],
    ['info', 'status', 'info-circle'],
    ['success', 'status', 'circle-check'],
    ['warning', 'alert', 'alert-triangle'],
    ['error', 'alert', 'alert-circle'],
  ] as const)('variant="%s": rol %s, su color y su icono', (variant, role, icon) => {
    render(<Toast variant={variant} duration={null}>Aviso</Toast>)
    const toast = screen.getByRole(role)
    expect(toast).toHaveClass(`bg-toast-background-${variant}`, `border-toast-border-${variant}`)
    const svg = toast.querySelector('svg')!
    expect(svg).toHaveClass(`tabler-icon-${icon}`)
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it('con onClose sale el botón Cerrar, que lo llama', () => {
    const onClose = vi.fn()
    render(<Toast onClose={onClose}>Aviso</Toast>)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('sin onClose no hay botón Cerrar', () => {
    render(<Toast>Aviso</Toast>)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('className se añade a sus clases', () => {
    render(<Toast className="mb-2">Aviso</Toast>)
    expect(screen.getByRole('status')).toHaveClass('mb-2', 'shadow-toast')
  })

  describe('duration (cierre automático)', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())
    const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

    it('por defecto se cierra solo a los 5 segundos', () => {
      const onClose = vi.fn()
      render(<Toast onClose={onClose}>Cita guardada</Toast>)
      wait(4999)
      expect(onClose).not.toHaveBeenCalled()
      wait(1)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('duration cambia cuánto tarda', () => {
      const onClose = vi.fn()
      render(<Toast onClose={onClose} duration={2000}>Cita guardada</Toast>)
      wait(2000)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('duration={null} hace que no se cierre solo', () => {
      const onClose = vi.fn()
      render(<Toast onClose={onClose} duration={null}>Cita guardada</Toast>)
      wait(60_000)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('los errores no se cierran solos por defecto', () => {
      const onClose = vi.fn()
      render(<Toast variant="error" onClose={onClose}>No se pudo guardar</Toast>)
      wait(60_000)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('un error con duration sí se cierra solo', () => {
      const onClose = vi.fn()
      render(<Toast variant="error" onClose={onClose} duration={3000}>No se pudo guardar</Toast>)
      wait(3000)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('hover: con el ratón encima la cuenta atrás se para, y al salir empieza de nuevo', () => {
      const onClose = vi.fn()
      render(<Toast onClose={onClose}>Cita guardada</Toast>)
      const toast = screen.getByRole('status')
      wait(4000)
      fireEvent.mouseEnter(toast)
      wait(10_000)
      expect(onClose).not.toHaveBeenCalled()
      fireEvent.mouseLeave(toast)
      wait(4999)
      expect(onClose).not.toHaveBeenCalled()
      wait(1)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('focus-within: con el foco en el botón Cerrar la cuenta atrás se para', () => {
      const onClose = vi.fn()
      render(<Toast onClose={onClose}>Cita guardada</Toast>)
      const close = screen.getByRole('button', { name: 'Cerrar' })
      act(() => close.focus())
      wait(10_000)
      expect(onClose).not.toHaveBeenCalled()
      act(() => close.blur())
      wait(5000)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('usa siempre el onClose más reciente', () => {
      const first = vi.fn()
      const second = vi.fn()
      const { rerender } = render(<Toast onClose={first}>Cita guardada</Toast>)
      rerender(<Toast onClose={second}>Cita guardada</Toast>)
      wait(5000)
      expect(first).not.toHaveBeenCalled()
      expect(second).toHaveBeenCalledTimes(1)
    })
  })
})
