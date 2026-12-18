import type { Meta, StoryObj } from '@storybook/react-vite'

/**
 * VISTA PREVIA PROVISIONAL del Switch (skill ds-component-creator, paso 4).
 * Todavía no es el componente: monta a mano sus partes del contrato (root, track,
 * thumb y label) con sus tokens reales, para ver cómo queda antes de construirlo.
 * Se sustituye por las historias definitivas en el paso 6.
 */
function PreviewSwitch({ label, checked, disabled }: { label: string; checked?: boolean; disabled?: boolean }) {
  return (
    <label className="group inline-flex items-center gap-switch-gap py-switch-padding-y text-switch-label text-switch-label-text-neutral has-disabled:text-switch-label-text-neutral-disabled">
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          readOnly
          className="peer appearance-none w-switch-track-width h-switch-track-height rounded-switch-track-radius border-width-switch-track border-switch-track-border-neutral bg-switch-track-background-neutral transition-colors enabled:group-hover:bg-switch-track-background-neutral-hover checked:border-switch-track-border-primary checked:bg-switch-track-background-primary enabled:checked:group-hover:bg-switch-track-background-primary-hover disabled:border-switch-track-border-neutral-disabled disabled:bg-switch-track-background-neutral-disabled focus-visible:focus-ring-switch-primary"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-switch-thumb-inset left-switch-thumb-inset size-switch-thumb-size rounded-switch-thumb-radius bg-switch-thumb-background-neutral transition-transform peer-checked:translate-x-switch-thumb-travel peer-checked:bg-switch-thumb-background-primary peer-disabled:bg-switch-thumb-background-neutral-disabled"
        />
      </span>
      <span>{label}</span>
    </label>
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: PreviewSwitch,
  args: { label: 'Recordatorios de la medicación', checked: false, disabled: false },
} satisfies Meta<typeof PreviewSwitch>

export default meta
type Story = StoryObj<typeof meta>

/** Vista previa: desactivado y activado, normales y con disabled. */
export const VistaPrevia: Story = {
  render: () => (
    <div className="flex flex-col">
      <PreviewSwitch label="Recordatorios de la medicación" />
      <PreviewSwitch label="Recordatorios de la medicación" checked />
      <PreviewSwitch label="Avisos de citas por correo" disabled />
      <PreviewSwitch label="Avisos de citas por correo" checked disabled />
    </div>
  ),
}
