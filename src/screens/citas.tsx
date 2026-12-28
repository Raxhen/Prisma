import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX } from '@tabler/icons-react'
import { Badge, Button, Card, CardFooter, CardHeader, Dialog, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Citas'

type Appointment = {
  id: number
  when: string
  specialty: string
  place: string
}

// Todavía no hay datos de verdad: la pantalla empieza con estas citas.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    when: 'Lunes, 12 de enero · 10:30',
    specialty: 'Cardiología con la Dra. Ruiz',
    place: 'Centro de salud Las Delicias, consulta 4',
  },
  {
    id: 2,
    when: 'Jueves, 22 de enero · 17:15',
    specialty: 'Análisis de sangre',
    place: 'Hospital Clínico, planta baja',
  },
]

export default function Citas() {
  const [appointments, setAppointments] = useState(initialAppointments)
  // La cita que se va a cancelar: mientras hay una, el diálogo está abierto.
  const [pending, setPending] = useState<Appointment | null>(null)
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  function confirmCancel() {
    if (!pending) return
    setAppointments((list) => list.filter((a) => a.id !== pending.id))
    setCancelled(pending)
    setPending(null)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-space-lg p-space-lg">
      {/* El tamaño lo pone el estilo de texto (docs/accesibilidad.md, regla 4). */}
      <h1 className="text-heading">Mis citas</h1>

      {appointments.length === 0 ? (
        <p>No tienes citas próximas.</p>
      ) : (
        <ul className="flex flex-col gap-space-md">
          {appointments.map((appointment) => (
            <li key={appointment.id}>
              <Card>
                <CardHeader
                  headingLevel={2}
                  iconStart={<IconCalendarEvent />}
                  heading={appointment.when}
                  description={`${appointment.specialty}. ${appointment.place}`}
                  action={<Badge variant="info">Próxima</Badge>}
                />
                <CardFooter>
                  <Button
                    variant="error"
                    iconStart={<IconCalendarX />}
                    onClick={() => setPending(appointment)}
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
        open={pending !== null}
        onClose={() => setPending(null)}
        heading="¿Cancelar esta cita?"
        description={
          pending
            ? `${pending.specialty}, el ${pending.when.toLowerCase()}. Si la cancelas, tendrás que pedir otra.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>
              Mantener cita
            </Button>
            <Button variant="error" onClick={confirmCancel}>
              Cancelar cita
            </Button>
          </>
        }
      />

      {cancelled && (
        <div className="fixed right-space-lg bottom-space-lg">
          <Toast
            key={cancelled.id}
            variant="success"
            heading="Cita cancelada"
            onClose={() => setCancelled(null)}
          >
            {`${cancelled.specialty}, ${cancelled.when.toLowerCase()}.`}
          </Toast>
        </div>
      )}
    </main>
  )
}
