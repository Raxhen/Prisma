import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX, IconStethoscope } from '@tabler/icons-react'
import { Badge, Button, Card, CardFooter, CardHeader, Dialog, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Citas'

type Appointment = {
  id: number
  specialty: string
  doctor: string
  date: string
  place: string
}

// Todavía no hay datos de verdad: la pantalla enseña unas citas de ejemplo.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina de familia',
    doctor: 'Dra. Lucía Martín',
    date: 'Lunes 11 de enero, 9:30',
    place: 'Centro de salud Norte, consulta 4',
  },
  {
    id: 2,
    specialty: 'Cardiología',
    doctor: 'Dr. Andrés Gil',
    date: 'Jueves 21 de enero, 12:15',
    place: 'Hospital General, planta 2',
  },
]

export default function CitasScreen() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [toCancel, setToCancel] = useState<Appointment | null>(null)
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  function confirmCancel() {
    if (!toCancel) return
    setAppointments((list) => list.filter((a) => a.id !== toCancel.id))
    setCancelled(toCancel)
    setToCancel(null)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      {/* Prisma todavía no tiene cabecera de pantalla: el h1 queda para el lector de pantalla. */}
      <h1 className="sr-only">Mis citas</h1>

      {cancelled && (
        <Toast variant="success" heading="Cita cancelada" onClose={() => setCancelled(null)}>
          {`Has cancelado tu cita de ${cancelled.specialty} del ${cancelled.date}.`}
        </Toast>
      )}

      {appointments.length === 0 ? (
        <Card variant="outlined">
          <CardHeader
            headingLevel={2}
            iconStart={<IconCalendarEvent />}
            heading="No tienes citas pendientes"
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
                  iconStart={<IconStethoscope />}
                  heading={appointment.specialty}
                  description={`${appointment.date} · ${appointment.doctor} · ${appointment.place}`}
                  action={<Badge variant="info">Próxima</Badge>}
                />
                <CardFooter>
                  <Button
                    variant="error"
                    iconStart={<IconCalendarX />}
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
        heading="¿Cancelar esta cita?"
        description={
          toCancel
            ? `${toCancel.specialty}, ${toCancel.date}. Si la cancelas, tendrás que pedir otra.`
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
    </div>
  )
}
