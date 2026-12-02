// Preparación común de los tests de lógica (npm test). Vitest la carga antes de cada
// archivo *.test.tsx (ver `test.setupFiles` en vite.config.ts).
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Quita lo que pintó cada test para que el siguiente empiece con la página vacía.
afterEach(() => cleanup())

// jsdom (el navegador simulado de los tests) no sabe abrir ni cerrar un <dialog>.
// Imitamos lo mínimo: showModal() pone el atributo open y close() lo quita y lanza el
// evento close, como hace el navegador. El foco y la tecla Esc de verdad se prueban
// en Storybook, en un navegador real.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
