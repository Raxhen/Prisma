import { useState } from 'react'
import { IconBell, IconBellOff, IconPill } from '@tabler/icons-react'
import { Badge, Card, CardHeader, Switch } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios de medicación'

type Reminder = {
  id: number
  time: string
  dose: string
  active: boolean
}

type Medication = {
  id: number
  name: string
  instructions: string
  reminders: Reminder[]
}

// Datos de ejemplo: todavía no hay una conexión con las recetas reales.
const initialMedications: Medication[] = [
  {
    id: 1,
    name: 'Omeprazol 20 mg',
    instructions: 'En ayunas, media hora antes del desayuno',
    reminders: [{ id: 11, time: '08:00', dose: '1 cápsula', active: true }],
  },
  {
    id: 2,
    name: 'Ibuprofeno 600 mg',
    instructions: 'Con comida, cada 8 horas',
    reminders: [
      { id: 21, time: '08:30', dose: '1 comprimido', active: true },
      { id: 22, time: '16:30', dose: '1 comprimido', active: true },
      { id: 23, time: '00:30', dose: '1 comprimido', active: false },
    ],
  },
  {
    id: 3,
    name: 'Vitamina D 25.000 UI',
    instructions: 'Una vez al mes, el día 1',
    reminders: [{ id: 31, time: '10:00', dose: '1 ampolla', active: false }],
  },
]

export default function Recordatorios() {
  const [medications, setMedications] = useState(initialMedications)

  function toggle(reminderId: number, active: boolean) {
    setMedications((meds) =>
      meds.map((med) => ({
        ...med,
        reminders: med.reminders.map((r) =>
          r.id === reminderId ? { ...r, active } : r,
        ),
      })),
    )
  }

  const all = medications.flatMap((m) => m.reminders)
  const activeCount = all.filter((r) => r.active).length

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Recordatorios de medicación
        </h1>
        <p className="mt-1 text-gray-600">
          Elige de qué tomas quieres recibir un aviso. Los cambios se guardan al
          momento.
        </p>
        {/* aria-live: el lector de pantalla anuncia el nuevo recuento al cambiar un interruptor. */}
        <p
          aria-live="polite"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gray-800"
        >
          <IconBell className="size-5 text-emerald-700" aria-hidden="true" />
          {activeCount} de {all.length} recordatorios activos
        </p>
      </header>

      <ul className="mt-6 flex flex-col gap-4">
        {medications.map((med) => {
          const medActive = med.reminders.filter((r) => r.active).length
          return (
            <li key={med.id}>
              <Card>
                <CardHeader
                  icon={<IconPill />}
                  title={med.name}
                  description={med.instructions}
                  action={
                    medActive === 0 ? (
                      <Badge
                        variant="neutral"
                        size="sm"
                        icon={<IconBellOff aria-hidden="true" />}
                      >
                        Sin avisos
                      </Badge>
                    ) : (
                      <Badge variant="success" size="sm">
                        {medActive === 1 ? '1 aviso' : `${medActive} avisos`}
                      </Badge>
                    )
                  }
                />
                {/* aria-label: el lector de pantalla dice de qué medicamento son estos avisos. */}
                <ul
                  aria-label={`Recordatorios de ${med.name}`}
                  className="mt-4 divide-y divide-gray-200 border-t border-gray-200">
                  {med.reminders.map((r) => (
                    <li key={r.id} className="py-3">
                      <Switch
                        label={`${r.time} · ${r.dose}`}
                        hint={
                          r.active ? 'Recibirás un aviso' : 'No recibirás aviso'
                        }
                        checked={r.active}
                        onCheckedChange={(value) => toggle(r.id, value)}
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
