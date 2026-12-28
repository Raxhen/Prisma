import { useState } from 'react'
import { IconCalendarEvent, IconX } from '@tabler/icons-react'
import {
  Badge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  Dialog,
  Toast,
} from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Citas'

type Appointment = {
  id: number
  /** Fecha y hora: es información médica, así que va en el encabezado (7:1). */
  when: string
  who: string
}

// Todavía no hay datos de verdad: la pantalla enseña unas citas de ejemplo.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    when: 'Lunes 12 de enero, 10:30',
    who: 'Dra. Marta Ruiz · Medicina general',
  },
  {
    id: 2,
    when: 'Jueves 22 de enero, 17:15',
    who: 'Dr. Javier Gómez · Análisis de sangre',
  },
]

export default function CitasScreen() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [toCancel, setToCancel] = useState<Appointment | null>(null)
  const [cancelled, setCancelled] = useState(false)

  function confirmCancel() {
    if (!toCancel) return
    setAppointments((list) => list.filter((a) => a.id !== toCancel.id))
    setToCancel(null)
    setCancelled(true)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-heading">Mis citas</h1>

      {appointments.length === 0 ? (
        <Card variant="outlined">
          <CardHeader
            headingLevel={2}
            heading="No tienes citas próximas"
            description="Cuando pidas una cita, aparecerá aquí."
          />
        </Card>
      ) : (
        <ul className="flex flex-col gap-4">
          {appointments.map((appointment) => (
            <li key={appointment.id}>
              <Card variant="outlined">
                <CardHeader
                  headingLevel={2}
                  iconStart={<IconCalendarEvent />}
                  heading={appointment.when}
                  description={appointment.who}
                  action={<Badge variant="info">Próxima</Badge>}
                />
                <CardFooter>
                  <Button
                    variant="error"
                    iconStart={<IconX />}
                    onClick={() => setToCancel(appointment)}
                  >
                    Cancelar cita
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={toCancel !== null}
        onClose={() => setToCancel(null)}
        heading="¿Cancelar la cita?"
        description={
          toCancel
            ? `Se cancelará tu cita del ${toCancel.when.toLowerCase()}. No se puede deshacer.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setToCancel(null)}>
              Mantener cita
            </Button>
            <Button variant="error" onClick={confirmCancel}>
              Cancelar cita
            </Button>
          </>
        }
      />

      {cancelled && (
        <div className="fixed bottom-6 right-6">
          <Toast variant="success" onClose={() => setCancelled(false)}>
            Cita cancelada
          </Toast>
        </div>
      )}
    </div>
  )
}
