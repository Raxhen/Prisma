import { useState } from 'react'
import {
  IconBell,
  IconBellOff,
  IconMoon,
  IconPill,
  IconSun,
  IconSunrise,
} from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { Badge, Card, CardHeader, Switch } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios de medicación'

type Reminder = {
  id: number
  medicine: string
  dose: string
  time: string
  frequency: string
  active: boolean
}

type Moment = { name: string; icon: ReactNode; from: string; to: string }

// Todavía no hay datos reales: la pantalla parte de una lista de ejemplo.
const initialReminders: Reminder[] = [
  {
    id: 1,
    medicine: 'Omeprazol',
    dose: '20 mg',
    time: '08:00',
    frequency: 'Todos los días, en ayunas',
    active: true,
  },
  {
    id: 2,
    medicine: 'Enalapril',
    dose: '10 mg',
    time: '09:00',
    frequency: 'Todos los días, con el desayuno',
    active: true,
  },
  {
    id: 3,
    medicine: 'Vitamina D',
    dose: '25.000 UI',
    time: '10:00',
    frequency: 'Los lunes',
    active: false,
  },
  {
    id: 4,
    medicine: 'Paracetamol',
    dose: '1 g',
    time: '15:00',
    frequency: 'Cada 8 horas, si hay dolor',
    active: false,
  },
  {
    id: 5,
    medicine: 'Metformina',
    dose: '850 mg',
    time: '21:00',
    frequency: 'Todos los días, con la cena',
    active: true,
  },
  {
    id: 6,
    medicine: 'Atorvastatina',
    dose: '20 mg',
    time: '22:30',
    frequency: 'Todos los días, antes de dormir',
    active: true,
  },
]

// Los recordatorios se agrupan por momento del día según su hora.
const moments: Moment[] = [
  { name: 'Mañana', icon: <IconSunrise />, from: '00:00', to: '13:59' },
  { name: 'Tarde', icon: <IconSun />, from: '14:00', to: '20:29' },
  { name: 'Noche', icon: <IconMoon />, from: '20:30', to: '23:59' },
]

function ReminderRow({
  reminder,
  onToggle,
}: {
  reminder: Reminder
  onToggle: (active: boolean) => void
}) {
  return (
    <li className="flex items-center gap-4 py-4">
      {/* La hora ya se lee dentro del Switch; aquí solo se muestra grande. */}
      <span
        aria-hidden="true"
        className={`w-14 shrink-0 text-lg font-semibold tabular-nums ${
          reminder.active ? 'text-gray-900' : 'text-gray-500'
        }`}
      >
        {reminder.time}
      </span>
      <span
        aria-hidden="true"
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5 ${
          reminder.active
            ? 'bg-teal-100 text-teal-800'
            : 'bg-gray-100 text-gray-500'
        }`}
      >
        <IconPill />
      </span>
      <Switch
        className="min-w-0 flex-1"
        label={`${reminder.medicine} ${reminder.dose}`}
        description={`A las ${reminder.time} · ${reminder.frequency}`}
        checked={reminder.active}
        onChange={onToggle}
      />
    </li>
  )
}

export default function Recordatorios() {
  const [reminders, setReminders] = useState(initialReminders)
  const activeCount = reminders.filter((r) => r.active).length

  function toggle(id: number, active: boolean) {
    setReminders((list) =>
      list.map((r) => (r.id === id ? { ...r, active } : r)),
    )
  }

  const groups = moments
    .map((m) => ({
      ...m,
      items: reminders
        .filter((r) => r.time >= m.from && r.time <= m.to)
        .sort((a, b) => a.time.localeCompare(b.time)),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6">
      {/* Cabecera escrita a mano: CardHeader siempre usa un h3 y la pantalla necesita un h1. */}
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
          <IconBell className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <h1 className="text-2xl font-semibold text-gray-900">
            Recordatorios de medicación
          </h1>
          <p className="text-sm text-gray-600">
            Elige qué avisos quieres recibir para tomar tus medicamentos.
          </p>
        </div>
        {/* aria-live: el lector de pantalla anuncia el nuevo total al cambiar un interruptor. */}
        <p aria-live="polite">
          <Badge
            variant={activeCount > 0 ? 'success' : 'neutral'}
            icon={activeCount > 0 ? <IconBell /> : <IconBellOff />}
          >
            {activeCount} de {reminders.length} activos
          </Badge>
        </p>
      </header>

      {groups.map((group) => (
        <Card key={group.name} padding="sm">
          <section aria-labelledby={`momento-${group.name}`}>
            <CardHeader
              id={`momento-${group.name}`}
              title={group.name}
              icon={group.icon}
              description={`${group.items.length} ${
                group.items.length === 1 ? 'recordatorio' : 'recordatorios'
              }`}
            />
            <ul className="mt-2 divide-y divide-gray-200">
              {group.items.map((r) => (
                <ReminderRow
                  key={r.id}
                  reminder={r}
                  onToggle={(active) => toggle(r.id, active)}
                />
              ))}
            </ul>
          </section>
        </Card>
      ))}

      <p className="text-center text-sm text-gray-600">
        Un recordatorio apagado no te avisará, pero sigue en tu lista de
        medicación.
      </p>
    </div>
  )
}
