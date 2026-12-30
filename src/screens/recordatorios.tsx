import { useRef, useState } from 'react'
import { IconBell, IconPill } from '@tabler/icons-react'
import { Card, CardHeader, PageHeader, Switch, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Reminder = {
  id: string
  /** Nombre y dosis del medicamento, el encabezado de la tarjeta. */
  medicine: string
  /** Cuándo se toma, completo y sin abreviaturas (contracts/card.json, content). */
  schedule: string
  /** Texto del interruptor: la opción que se activa, sin verbo (contracts/switch.json). */
  label: string
  /** Cómo se nombra el medicamento en el aviso de confirmación. */
  short: string
  active: boolean
}

// Todavía no hay datos de verdad: la pantalla empieza con estos recordatorios.
const initialReminders: Reminder[] = [
  {
    id: 'ibuprofeno',
    medicine: 'Ibuprofeno 600 mg',
    schedule: 'Cada 8 horas, después de comer: a las 8:00, a las 16:00 y a las 24:00',
    label: 'Recordatorios del ibuprofeno',
    short: 'del ibuprofeno',
    active: true,
  },
  {
    id: 'omeprazol',
    medicine: 'Omeprazol 20 mg',
    schedule: 'Una vez al día, en ayunas: a las 7:30',
    label: 'Recordatorios del omeprazol',
    short: 'del omeprazol',
    active: true,
  },
  {
    id: 'vitamina-d',
    medicine: 'Vitamina D 25 000 UI',
    schedule: 'Una vez al mes, el día 1, con el desayuno',
    label: 'Recordatorios de la vitamina D',
    short: 'de la vitamina D',
    active: false,
  },
]

export default function Recordatorios() {
  const [reminders, setReminders] = useState(initialReminders)
  // El aviso que confirma el último cambio. Uno cada vez: el nuevo sustituye al anterior.
  const [notice, setNotice] = useState<{ key: number; text: string } | null>(null)
  const nextKey = useRef(1)

  function toggle(id: string, active: boolean) {
    setReminders((list) => list.map((r) => (r.id === id ? { ...r, active } : r)))
    const reminder = reminders.find((r) => r.id === id)
    if (!reminder) return
    setNotice({
      key: nextKey.current++,
      text: `Recordatorios ${reminder.short} ${active ? 'activados' : 'desactivados'}`,
    })
  }

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col">
      <PageHeader
        heading="Recordatorios"
        description="Elige de qué medicamentos quieres recibir un aviso a la hora de tomarlos"
        iconStart={<IconBell />}
      />

      <main className="overflow-y-auto p-space-lg">
        <ul className="flex flex-col gap-space-md">
          {reminders.map((r) => (
            <li key={r.id}>
              <Card>
                <CardHeader
                  headingLevel={2}
                  heading={r.medicine}
                  description={r.schedule}
                  iconStart={<IconPill />}
                />
                <Switch
                  className="mt-space-sm"
                  label={r.label}
                  checked={r.active}
                  onChange={(e) => toggle(r.id, e.target.checked)}
                />
              </Card>
            </li>
          ))}
        </ul>
      </main>

      {notice && (
        <div className="fixed right-6 bottom-6 left-6 flex justify-end">
          <Toast key={notice.key} variant="success" onClose={() => setNotice(null)}>
            {notice.text}
          </Toast>
        </div>
      )}
    </div>
  )
}
