import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  IconBellOff,
  IconBellRinging,
  IconMoon,
  IconPill,
  IconSun,
  IconSunset2,
} from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Moment = 'mañana' | 'mediodía' | 'noche'

type Reminder = {
  id: number
  medication: string
  dose: string
  time: string
  frequency: string
  moment: Moment
  active: boolean
}

// Datos de ejemplo: todavía no se leen de la cuenta de la persona.
const initialReminders: Reminder[] = [
  {
    id: 1,
    medication: 'Levotiroxina 50 mcg',
    dose: '1 comprimido en ayunas',
    time: '08:00',
    frequency: 'Todos los días',
    moment: 'mañana',
    active: true,
  },
  {
    id: 2,
    medication: 'Omeprazol 20 mg',
    dose: '1 cápsula antes del desayuno',
    time: '08:30',
    frequency: 'Todos los días',
    moment: 'mañana',
    active: true,
  },
  {
    id: 3,
    medication: 'Metformina 850 mg',
    dose: '1 comprimido con la comida',
    time: '14:00',
    frequency: 'De lunes a viernes',
    moment: 'mediodía',
    active: false,
  },
  {
    id: 4,
    medication: 'Atorvastatina 20 mg',
    dose: '1 comprimido',
    time: '22:00',
    frequency: 'Todos los días',
    moment: 'noche',
    active: true,
  },
  {
    id: 5,
    medication: 'Vitamina D 25.000 UI',
    dose: '1 ampolla bebible',
    time: '21:30',
    frequency: 'Los domingos',
    moment: 'noche',
    active: false,
  },
]

const moments: { id: Moment; title: string; icon: ReactNode }[] = [
  { id: 'mañana', title: 'Mañana', icon: <IconSun /> },
  { id: 'mediodía', title: 'Mediodía', icon: <IconSunset2 /> },
  { id: 'noche', title: 'Noche', icon: <IconMoon /> },
]

function ReminderCard({
  reminder,
  onToggle,
}: {
  reminder: Reminder
  onToggle: (active: boolean) => void
}) {
  return (
    <li>
      <Card
        padding="sm"
        className={`flex items-center gap-4 ${reminder.active ? '' : 'bg-gray-50'}`}
      >
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-6 ${
            reminder.active ? 'bg-teal-100 text-teal-800' : 'bg-gray-200 text-gray-700'
          }`}
          aria-hidden="true"
        >
          <IconPill />
        </span>

        <div className="min-w-0 flex-1">
          <p
            className={`text-2xl font-semibold tabular-nums ${
              reminder.active ? 'text-gray-900' : 'text-gray-600'
            }`}
          >
            {reminder.time}
          </p>
          {/* La etiqueta del interruptor es el nombre del medicamento: así el lector
              de pantalla dice, por ejemplo, "Omeprazol 20 mg, interruptor, activado". */}
          <Switch
            label={reminder.medication}
            description={
              <>
                {reminder.dose} · {reminder.frequency} a las {reminder.time}
                {!reminder.active && (
                  <>
                    {' '}
                    <Badge size="sm" icon={<IconBellOff aria-hidden="true" />}>
                      Sin aviso
                    </Badge>
                  </>
                )}
              </>
            }
            checked={reminder.active}
            onChange={onToggle}
          />
        </div>
      </Card>
    </li>
  )
}

export default function RecordatoriosScreen() {
  const [reminders, setReminders] = useState(initialReminders)

  const activeCount = reminders.filter((r) => r.active).length

  function toggle(id: number, active: boolean) {
    setReminders((current) =>
      current.map((r) => (r.id === id ? { ...r, active } : r)),
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-3xl font-semibold text-gray-900">
          Recordatorios de medicación
        </h1>
        <p className="mt-2 text-gray-600">
          Elige de qué tomas quieres recibir un aviso. Apagar un recordatorio no
          cambia tu receta: solo deja de avisarte.
        </p>
      </header>

      <Card variant="filled" padding="sm" className="mt-6 flex items-center gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-teal-800 [&_svg]:size-5"
          aria-hidden="true"
        >
          <IconBellRinging />
        </span>
        {/* role="status": el lector de pantalla lee el resumen cada vez que cambia. */}
        <p role="status" className="font-medium text-gray-900">
          {activeCount === 0
            ? 'No tienes ningún recordatorio activo.'
            : `${activeCount} de ${reminders.length} recordatorios activos.`}
        </p>
      </Card>

      {moments.map((moment) => {
        const items = reminders
          .filter((r) => r.moment === moment.id)
          .sort((a, b) => a.time.localeCompare(b.time))
        if (items.length === 0) return null
        const headingId = `momento-${moment.id}`

        return (
          <section key={moment.id} aria-labelledby={headingId} className="mt-8">
            <h2
              id={headingId}
              className="flex items-center gap-2 text-lg font-semibold text-gray-900 [&_svg]:size-5 [&_svg]:text-teal-800"
            >
              <span aria-hidden="true">{moment.icon}</span>
              {moment.title}
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {items.map((r) => (
                <ReminderCard
                  key={r.id}
                  reminder={r}
                  onToggle={(active) => toggle(r.id, active)}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
