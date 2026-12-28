import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarOff,
  IconClock,
  IconMapPin,
  IconX,
} from '@tabler/icons-react'
import { Badge, Button, Card, CardFooter, CardHeader } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Citas'

type Appointment = {
  id: number
  specialty: string
  doctor: string
  date: string
  time: string
  place: string
}

// Todavía no hay datos de verdad: la pantalla muestra unas citas de ejemplo.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Dentista',
    doctor: 'Dra. Lucía Martín',
    date: 'Lunes, 11 de enero',
    time: '10:30',
    place: 'Clínica Dental Centro, consulta 4',
  },
  {
    id: 2,
    specialty: 'Oftalmología',
    doctor: 'Dr. Javier Ruiz',
    date: 'Jueves, 21 de enero',
    time: '17:15',
    place: 'Hospital San Rafael, planta 2',
  },
  {
    id: 3,
    specialty: 'Medicina general',
    doctor: 'Dra. Ana López',
    date: 'Martes, 2 de febrero',
    time: '09:00',
    place: 'Centro de Salud Norte',
  },
]

// Botón de cancelar cita: rojo #e11d48 (blanco sobre él da 4,7:1 de contraste, WCAG AA).
// Más oscuro al pasar el ratón (#be123c) y al pulsar (#9f1239).
// Lleva `!` porque tiene que ganar a los colores de la variante de Button.
// La forma sigue siendo `rounded-full`, igual que los demás botones: ya es el
// máximo redondeo posible (ver la PR).
const cancelButton =
  'bg-[#e11d48]! text-white! hover:bg-[#be123c]! active:bg-[#9f1239]!'

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: (id: number) => void
}) {
  const [confirming, setConfirming] = useState(false)

  return (
    <li>
      <Card>
        <CardHeader
          icon={<IconCalendarEvent />}
          title={appointment.specialty}
          description={appointment.doctor}
          action={<Badge variant="success">Confirmada</Badge>}
        />

        <dl className="mt-4 flex flex-col gap-2 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <dt>
              <IconClock className="size-4 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Fecha y hora</span>
            </dt>
            <dd>
              {appointment.date} · {appointment.time}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <IconMapPin className="size-4 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Lugar</span>
            </dt>
            <dd>{appointment.place}</dd>
          </div>
        </dl>

        {confirming ? (
          // Cancelar no se puede deshacer: antes se pregunta.
          <div
            role="alertdialog"
            aria-labelledby={`confirmar-${appointment.id}`}
            className="mt-6 rounded-xl bg-gray-50 p-4"
          >
            <p
              id={`confirmar-${appointment.id}`}
              className="font-medium text-gray-900"
            >
              ¿Seguro que quieres cancelar esta cita?
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Perderás la hora y tendrás que pedir una nueva.
            </p>
            <CardFooter className="mt-4">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                No, mantener
              </Button>
              <Button
                className={cancelButton}
                iconLeft={<IconX />}
                onClick={() => onCancel(appointment.id)}
              >
                Sí, cancelar cita
              </Button>
            </CardFooter>
          </div>
        ) : (
          <CardFooter>
            <Button
              className={cancelButton}
              iconLeft={<IconX />}
              onClick={() => setConfirming(true)}
            >
              Cancelar cita
            </Button>
          </CardFooter>
        )}
      </Card>
    </li>
  )
}

export default function Citas() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [notice, setNotice] = useState('')

  function cancel(id: number) {
    const cancelled = appointments.find((a) => a.id === id)
    setAppointments((list) => list.filter((a) => a.id !== id))
    if (cancelled) {
      setNotice(
        `Has cancelado tu cita de ${cancelled.specialty.toLowerCase()} del ${cancelled.date.toLowerCase()}.`,
      )
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Mis citas</h1>
        <p className="mt-1 text-gray-600">Tus próximas consultas</p>
      </header>

      {/* role="status": el lector de pantalla lee el aviso cuando aparece. */}
      <p role="status" className={notice ? 'text-sm text-gray-700' : 'sr-only'}>
        {notice}
      </p>

      {appointments.length === 0 ? (
        <Card variant="filled" className="text-center">
          <IconCalendarOff
            className="mx-auto size-8 text-teal-800"
            aria-hidden="true"
          />
          <p className="mt-3 font-medium text-gray-900">
            No tienes citas pendientes
          </p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-4">
          {appointments.map((a) => (
            <AppointmentCard key={a.id} appointment={a} onCancel={cancel} />
          ))}
        </ul>
      )}
    </div>
  )
}
