import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  IconBell,
  IconBellOff,
  IconMoon,
  IconSun,
  IconSunset2,
} from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Moment = 'mañana' | 'tarde' | 'noche'

type Reminder = {
  id: number
  medicine: string
  dose: string
  time: string
  moment: Moment
  active: boolean
}

// Datos de ejemplo: todavía no hay un servidor del que leer la medicación.
const initialReminders: Reminder[] = [
  { id: 1, medicine: 'Omeprazol 20 mg', dose: '1 cápsula en ayunas', time: '08:00', moment: 'mañana', active: true },
  { id: 2, medicine: 'Enalapril 10 mg', dose: '1 comprimido con el desayuno', time: '09:00', moment: 'mañana', active: true },
  { id: 3, medicine: 'Paracetamol 1 g', dose: '1 comprimido si hay dolor', time: '15:00', moment: 'tarde', active: false },
  { id: 4, medicine: 'Metformina 850 mg', dose: '1 comprimido con la cena', time: '21:00', moment: 'noche', active: true },
  { id: 5, medicine: 'Atorvastatina 20 mg', dose: '1 comprimido antes de dormir', time: '23:00', moment: 'noche', active: false },
]

const moments: { key: Moment; title: string; icon: ReactNode }[] = [
  { key: 'mañana', title: 'Por la mañana', icon: <IconSun /> },
  { key: 'tarde', title: 'Por la tarde', icon: <IconSunset2 /> },
  { key: 'noche', title: 'Por la noche', icon: <IconMoon /> },
]

export default function Recordatorios() {
  const [reminders, setReminders] = useState(initialReminders)
  const activeCount = reminders.filter((r) => r.active).length

  function toggle(id: number, active: boolean) {
    setReminders((list) =>
      list.map((r) => (r.id === id ? { ...r, active } : r)),
    )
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
          {/* aria-live: al cambiar un interruptor, el lector de pantalla lee el nuevo total. */}
          <p className="text-sm text-gray-600" aria-live="polite">
            {activeCount === 1
              ? '1 recordatorio activo'
              : `${activeCount} recordatorios activos`}{' '}
            de {reminders.length}
          </p>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-8">
        {moments.map((moment) => {
          const items = reminders.filter((r) => r.moment === moment.key)
          if (items.length === 0) return null
          const headingId = `momento-${moment.key}`
          return (
            <section key={moment.key} aria-labelledby={headingId}>
              <h2
                id={headingId}
                className="flex items-center gap-2 text-base font-semibold text-gray-900 [&_svg]:size-5 [&_svg]:text-teal-800"
              >
                <span aria-hidden="true">{moment.icon}</span>
                {moment.title}
              </h2>
              <ul className="mt-3 flex flex-col gap-3">
                {items.map((r) => (
                  <li key={r.id}>
                    <Card padding="sm">
                      <div className="flex items-start gap-3">
                        <span className="w-14 shrink-0 pt-0.5 text-lg font-semibold text-gray-900 tabular-nums">
                          {r.time}
                        </span>
                        <Switch
                          className="min-w-0 flex-1"
                          checked={r.active}
                          onChange={(active) => toggle(r.id, active)}
                          label={
                            <>
                              {r.medicine}
                              <span className="sr-only">, a las {r.time}</span>
                            </>
                          }
                          description={
                            <span className="flex flex-wrap items-center gap-2">
                              {r.dose}
                              {!r.active && (
                                <Badge size="sm" icon={<IconBellOff aria-hidden="true" />}>
                                  Sin aviso
                                </Badge>
                              )}
                            </span>
                          }
                        />
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
