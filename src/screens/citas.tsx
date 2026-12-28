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
  specialty: string
  when: string
  where: string
  cancelled: boolean
}

// Todavía no hay datos de verdad: la pantalla enseña unas citas de ejemplo.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina de familia',
    when: 'Lunes 11 de enero de 2027, a las 9:30',
    where: 'Centro de salud Norte, consulta 4',
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    when: 'Jueves 21 de enero de 2027, a las 8:15',
    where: 'Laboratorio del Hospital General, planta baja',
  },
  {
    id: 3,
    specialty: 'Cardiología',
    when: 'Martes 2 de febrero de 2027, a las 12:00',
    where: 'Hospital General, consultas externas, puerta 12',
  },
].map((a) => ({ ...a, cancelled: false }))

export default function CitasScreen() {
  const [appointments, setAppointments] = useState(initialAppointments)
  // La cita que se va a cancelar: mientras haya una, el diálogo está abierto.
  const [pending, setPending] = useState<Appointment | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  function confirmCancel() {
    if (!pending) return
    setAppointments((list) =>
      list.map((a) => (a.id === pending.id ? { ...a, cancelled: true } : a)),
    )
    setToast(`Cita de ${pending.specialty.toLowerCase()} cancelada`)
    setPending(null)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-heading">Mis citas</h1>

      <ul className="flex flex-col gap-4">
        {appointments.map((a, index) => (
          <li key={a.id}>
            <Card variant={index === 0 && !a.cancelled ? 'elevated' : 'outlined'}>
              <CardHeader
                headingLevel={2}
                heading={a.specialty}
                description={`${a.when}. ${a.where}.`}
                iconStart={<IconCalendarEvent />}
                action={
                  a.cancelled ? (
                    <Badge variant="neutral">Cancelada</Badge>
                  ) : index === 0 ? (
                    <Badge variant="info">Próxima</Badge>
                  ) : (
                    <Badge variant="success">Confirmada</Badge>
                  )
                }
              />
              {!a.cancelled && (
                <CardFooter>
                  <Button
                    variant="error"
                    iconStart={<IconX />}
                    onClick={() => setPending(a)}
                  >
                    Cancelar cita
                  </Button>
                </CardFooter>
              )}
            </Card>
          </li>
        ))}
      </ul>

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        heading="¿Cancelar la cita?"
        description={
          pending
            ? `Se cancelará tu cita de ${pending.specialty.toLowerCase()} del ${pending.when.toLowerCase()}. Para volver a tenerla, tendrás que pedir una nueva.`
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

      {toast && (
        <div className="fixed right-6 bottom-6">
          <Toast variant="success" onClose={() => setToast(null)}>
            {toast}
          </Toast>
        </div>
      )}
    </div>
  )
}
