import { useState } from 'react'
import { IconBell, IconPill } from '@tabler/icons-react'
import { Card, CardHeader, PageHeader, Switch, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Reminder = {
  id: string
  time: string
  active: boolean
}

type Medication = {
  id: string
  name: string
  schedule: string
  reminders: Reminder[]
}

// Todavía no hay datos de verdad: la pantalla empieza con una lista fija.
const initialMedications: Medication[] = [
  {
    id: 'metformina',
    name: 'Metformina 850 mg',
    schedule: 'Un comprimido cada 12 horas, con el desayuno y la cena',
    reminders: [
      { id: 'metformina-8', time: '8:00', active: true },
      { id: 'metformina-20', time: '20:00', active: true },
    ],
  },
  {
    id: 'enalapril',
    name: 'Enalapril 10 mg',
    schedule: 'Un comprimido al día, por la mañana',
    reminders: [{ id: 'enalapril-9', time: '9:00', active: true }],
  },
  {
    id: 'ibuprofeno',
    name: 'Ibuprofeno 600 mg',
    schedule: 'Un comprimido cada 8 horas si hay dolor, después de comer',
    reminders: [
      { id: 'ibuprofeno-8', time: '8:00', active: false },
      { id: 'ibuprofeno-16', time: '16:00', active: false },
    ],
  },
]

type Notice = { id: number; text: string }

export default function Recordatorios() {
  const [medications, setMedications] = useState(initialMedications)
  const [notice, setNotice] = useState<Notice | null>(null)

  function toggle(medication: Medication, reminder: Reminder, active: boolean) {
    setMedications((list) =>
      list.map((m) =>
        m.id !== medication.id
          ? m
          : {
              ...m,
              reminders: m.reminders.map((r) => (r.id === reminder.id ? { ...r, active } : r)),
            },
      ),
    )
    // Un aviso cada vez: el nuevo sustituye al anterior (con otro id, vuelve a contar el tiempo).
    setNotice((previous) => ({
      id: (previous?.id ?? 0) + 1,
      text: `Aviso de las ${reminder.time} de ${medication.name} ${active ? 'activado' : 'desactivado'}`,
    }))
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-space-lg">
      <PageHeader
        heading="Recordatorios"
        description="Elige a qué horas quieres que te avisemos de cada medicamento"
        iconStart={<IconBell />}
      />

      <ul className="flex flex-col gap-space-md px-space-lg pb-space-lg">
        {medications.map((medication) => (
          <li key={medication.id}>
            <Card>
              <CardHeader
                headingLevel={2}
                heading={medication.name}
                description={medication.schedule}
                iconStart={<IconPill />}
              />
              <ul aria-label={`Avisos de ${medication.name}`} className="mt-space-sm flex flex-col">
                {medication.reminders.map((reminder) => (
                  <li key={reminder.id}>
                    <Switch
                      label={`Aviso de las ${reminder.time}`}
                      checked={reminder.active}
                      onChange={(e) => toggle(medication, reminder, e.target.checked)}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>

      {notice && (
        <div className="fixed inset-x-0 bottom-space-lg flex justify-center px-space-md">
          <Toast key={notice.id} onClose={() => setNotice(null)}>
            {notice.text}
          </Toast>
        </div>
      )}
    </div>
  )
}
