import { useRef, useState } from 'react'
import { IconBell, IconPill } from '@tabler/icons-react'
import { Badge, Card, CardHeader, PageHeader, Switch, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Recordatorios'

type Medicine = {
  id: string
  name: string
  schedule: string
  active: boolean
}

const initialMedicines: Medicine[] = [
  { id: 'omeprazol', name: 'Omeprazol 20 mg', schedule: 'Cada día a las 8:00, en ayunas', active: true },
  { id: 'ibuprofeno', name: 'Ibuprofeno 600 mg', schedule: 'Cada 8 horas, después de comer', active: true },
  { id: 'enalapril', name: 'Enalapril 10 mg', schedule: 'Cada día a las 21:00', active: false },
  { id: 'vitamina-d', name: 'Vitamina D 25 000 UI', schedule: 'Una vez a la semana, los lunes a las 9:00', active: false },
]

export default function Recordatorios() {
  const [medicines, setMedicines] = useState(initialMedicines)
  // Aviso que confirma el último cambio. Solo hay uno cada vez: el nuevo sustituye al anterior.
  const [notice, setNotice] = useState<{ key: number; text: string } | null>(null)
  const nextKey = useRef(1)

  const activeCount = medicines.filter((m) => m.active).length

  function toggle(id: string, active: boolean) {
    const medicine = medicines.find((m) => m.id === id)
    if (!medicine) return
    setMedicines((list) => list.map((m) => (m.id === id ? { ...m, active } : m)))
    setNotice({
      key: nextKey.current++,
      text: `Recordatorio de ${medicine.name} ${active ? 'activado' : 'desactivado'}.`,
    })
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <PageHeader
        heading="Recordatorios"
        description="Elige de qué medicamentos quieres recibir un aviso a su hora"
        iconStart={<IconBell />}
        action={<Badge variant="info">{`${activeCount} de ${medicines.length} activados`}</Badge>}
      />

      <ul className="flex flex-col gap-space-md p-space-lg">
        {medicines.map((m) => (
          <li key={m.id}>
            <Card>
              <CardHeader
                heading={m.name}
                description={m.schedule}
                iconStart={<IconPill />}
                headingLevel={2}
              />
              <Switch
                className="mt-space-sm"
                label={`Recordatorio de ${m.name}`}
                checked={m.active}
                onChange={(e) => toggle(m.id, e.target.checked)}
              />
            </Card>
          </li>
        ))}
      </ul>

      {notice && (
        <Toast
          key={notice.key}
          className="fixed right-space-lg bottom-space-lg"
          onClose={() => setNotice(null)}
        >
          {notice.text}
        </Toast>
      )}
    </div>
  )
}
