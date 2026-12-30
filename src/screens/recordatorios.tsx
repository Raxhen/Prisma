import { useState } from 'react'
import {
  IconBell,
  IconBellOff,
  IconClock,
  IconPill,
} from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Reminder = {
  id: number
  medicine: string
  dose: string
  time: string
  frequency: string
  active: boolean
}

// Datos de ejemplo: todavía no hay una medicación real conectada.
const initialReminders: Reminder[] = [
  {
    id: 1,
    medicine: 'Omeprazol',
    dose: '20 mg · 1 cápsula en ayunas',
    time: '08:00',
    frequency: 'Todos los días',
    active: true,
  },
  {
    id: 2,
    medicine: 'Enalapril',
    dose: '10 mg · 1 comprimido',
    time: '09:00',
    frequency: 'Todos los días',
    active: true,
  },
  {
    id: 3,
    medicine: 'Ibuprofeno',
    dose: '600 mg · 1 comprimido con comida',
    time: '14:00',
    frequency: 'Solo si hay dolor',
    active: false,
  },
  {
    id: 4,
    medicine: 'Vitamina D',
    dose: '25 000 UI · 1 ampolla',
    time: '10:00',
    frequency: 'Los domingos',
    active: true,
  },
  {
    id: 5,
    medicine: 'Simvastatina',
    dose: '20 mg · 1 comprimido',
    time: '22:00',
    frequency: 'Todos los días',
    active: false,
  },
]

function ReminderItem({
  reminder,
  onToggle,
}: {
  reminder: Reminder
  onToggle: (active: boolean) => void
}) {
  const { medicine, dose, time, frequency, active } = reminder
  return (
    <li>
      <Card
        padding="sm"
        className="flex items-center gap-4"
      >
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${
            active ? 'bg-teal-100 text-teal-800' : 'bg-gray-200 text-gray-600'
          }`}
        >
          <IconPill className="size-6" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 hyphens-auto">
          <h2 className="text-lg font-semibold wrap-anywhere text-gray-900">
            {medicine}
          </h2>
          <p className="text-sm wrap-anywhere text-gray-600">{dose}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-700">
            <span className="inline-flex items-center gap-1 font-medium">
              <IconClock className="size-4" aria-hidden="true" />
              {time}
            </span>
            <span aria-hidden="true">·</span>
            <span>{frequency}</span>
          </p>
        </div>

        {/* El texto del interruptor está oculto porque la tarjeta ya dice qué medicamento es,
            pero el lector de pantalla lo lee completo. */}
        <Switch
          checked={active}
          onChange={onToggle}
          label={`Recordatorio de ${medicine} a las ${time}`}
          hideLabel
        />
      </Card>
    </li>
  )
}

export default function Recordatorios() {
  const [reminders, setReminders] = useState(initialReminders)
  const [announcement, setAnnouncement] = useState('')

  const sorted = [...reminders].sort((a, b) => a.time.localeCompare(b.time))
  const activeCount = reminders.filter((r) => r.active).length

  function toggle(id: number, active: boolean) {
    setReminders((list) =>
      list.map((r) => (r.id === id ? { ...r, active } : r)),
    )
    const reminder = reminders.find((r) => r.id === id)
    if (reminder) {
      setAnnouncement(
        `Recordatorio de ${reminder.medicine} ${active ? 'activado' : 'desactivado'}.`,
      )
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
          <IconBell className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <h1 className="text-2xl font-semibold text-gray-900">
            Recordatorios de medicación
          </h1>
          <p className="text-sm text-gray-600">
            Elige de qué tomas quieres recibir un aviso.
          </p>
        </div>
        <Badge
          variant={activeCount > 0 ? 'success' : 'neutral'}
          icon={activeCount > 0 ? <IconBell /> : <IconBellOff />}
        >
          {activeCount} de {reminders.length} activos
        </Badge>
      </header>

      <ul className="mt-6 flex flex-col gap-3">
        {sorted.map((r) => (
          <ReminderItem
            key={r.id}
            reminder={r}
            onToggle={(active) => toggle(r.id, active)}
          />
        ))}
      </ul>

      {/* Mensaje invisible que el lector de pantalla lee al cambiar un recordatorio. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
