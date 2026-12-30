import { useRef, useState } from 'react'
import { IconBell, IconPill } from '@tabler/icons-react'
import { Card, CardHeader, PageHeader, Switch, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Reminder = {
  id: string
  /** Medicamento y dosis, como en la receta. */
  medicine: string
  /** Pauta completa, sin abreviaturas (contrato de Card, content). */
  schedule: string
  /** A qué horas llega el aviso. Es el texto del interruptor. */
  times: string
  active: boolean
}

// Todavía no hay datos de verdad: la pantalla empieza con esta lista fija.
const initialReminders: Reminder[] = [
  {
    id: 'ibuprofeno',
    medicine: 'Ibuprofeno 600\u00a0mg',
    schedule: '1 comprimido cada 8 horas, después de comer',
    times: 'Recordatorio a las 8:00, 16:00 y 0:00',
    active: true,
  },
  {
    id: 'omeprazol',
    medicine: 'Omeprazol 20\u00a0mg',
    schedule: '1 cápsula al día, en ayunas',
    times: 'Recordatorio a las 7:30',
    active: true,
  },
  {
    id: 'enalapril',
    medicine: 'Enalapril 10\u00a0mg',
    schedule: '1 comprimido cada 12 horas',
    times: 'Recordatorio a las 9:00 y 21:00',
    active: false,
  },
  {
    id: 'vitamina-d',
    medicine: 'Vitamina D 25\u00a0000\u00a0UI',
    schedule: '1 ampolla cada semana, el domingo',
    times: 'Recordatorio el domingo a las 10:00',
    active: false,
  },
]

type Notice = { key: number; text: string; active: boolean }

export default function Recordatorios() {
  const [reminders, setReminders] = useState(initialReminders)
  const [notice, setNotice] = useState<Notice | null>(null)
  const nextKey = useRef(1)

  function toggle(id: string, active: boolean) {
    setReminders((list) => list.map((r) => (r.id === id ? { ...r, active } : r)))
    const medicine = reminders.find((r) => r.id === id)?.medicine ?? ''
    // El aviso tiene efecto fuera de la pantalla (llega una notificación), así que un Toast
    // lo confirma (contrato de Switch, combinesWith). key: cada cambio es un aviso nuevo.
    setNotice({
      key: nextKey.current++,
      text: active
        ? `Te avisaremos para tomar ${medicine}.`
        : `Ya no te avisaremos para tomar ${medicine}.`,
      active,
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col">
      <PageHeader
        heading="Recordatorios"
        description="Elige de qué medicamentos quieres recibir un aviso"
        iconStart={<IconBell />}
      />

      <ul className="flex flex-col gap-space-md px-space-lg py-space-xl">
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
                label={r.times}
                checked={r.active}
                onChange={(e) => toggle(r.id, e.target.checked)}
                className="mt-space-sm"
              />
            </Card>
          </li>
        ))}
      </ul>

      {notice && (
        <div className="fixed right-4 bottom-4 left-4 flex justify-end">
          <Toast
            key={notice.key}
            variant={notice.active ? 'success' : 'neutral'}
            onClose={() => setNotice(null)}
          >
            {notice.text}
          </Toast>
        </div>
      )}
    </div>
  )
}
