import { useState } from 'react'
import { IconBell, IconPill } from '@tabler/icons-react'
import { Card, CardHeader, PageHeader, Switch, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Reminder = {
  id: string
  /** Medicamento y dosis, completos: es el encabezado de su tarjeta. */
  medicine: string
  /** Pauta, escrita completa, sin abreviaturas. */
  schedule: string
  /** Horas a las que llega el aviso: es el texto del interruptor. */
  times: string
  active: boolean
}

// Todavía no hay datos de verdad: la pantalla empieza con estos medicamentos.
const initialReminders: Reminder[] = [
  {
    id: 'ibuprofeno',
    medicine: 'Ibuprofeno 600 mg',
    schedule: 'Cada 8 horas, después de comer',
    times: 'Avisos a las 8:00, a las 16:00 y a las 0:00',
    active: true,
  },
  {
    id: 'omeprazol',
    medicine: 'Omeprazol 20 mg',
    schedule: 'Una vez al día, en ayunas',
    times: 'Aviso a las 7:30',
    active: true,
  },
  {
    id: 'enalapril',
    medicine: 'Enalapril 10 mg',
    schedule: 'Dos veces al día, en el desayuno y en la cena',
    times: 'Avisos a las 9:00 y a las 21:00',
    active: false,
  },
  {
    id: 'vitamina-d',
    medicine: 'Vitamina D 25 000 UI',
    schedule: 'Una vez al mes, el día 1',
    times: 'Aviso el día 1 a las 10:00',
    active: false,
  },
]

export default function Recordatorios() {
  const [reminders, setReminders] = useState(initialReminders)
  const [notice, setNotice] = useState<string | null>(null)

  function toggle(id: string, active: boolean) {
    setReminders((list) => list.map((r) => (r.id === id ? { ...r, active } : r)))
    const reminder = reminders.find((r) => r.id === id)
    if (reminder) {
      setNotice(
        active
          ? `Recordatorios de ${reminder.medicine} activados`
          : `Recordatorios de ${reminder.medicine} desactivados`,
      )
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <PageHeader
        heading="Recordatorios"
        description="Elige de qué medicamentos quieres recibir un aviso"
        iconStart={<IconBell />}
      />

      <ul className="flex flex-col gap-space-md p-space-lg">
        {reminders.map((r) => (
          <li key={r.id}>
            <Card>
              <CardHeader
                heading={r.medicine}
                description={r.schedule}
                iconStart={<IconPill />}
                headingLevel={2}
              />
              <Switch
                className="mt-space-md"
                label={r.times}
                checked={r.active}
                onChange={(e) => toggle(r.id, e.target.checked)}
              />
            </Card>
          </li>
        ))}
      </ul>

      {notice && (
        <Toast key={notice} className="fixed right-space-lg bottom-space-lg" onClose={() => setNotice(null)}>
          {notice}
        </Toast>
      )}
    </div>
  )
}
