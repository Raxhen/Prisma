import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconClock,
  IconMapPin,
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
  cancelled: boolean
}

// Datos de ejemplo: todavía no hay citas reales.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Dentista',
    doctor: 'Dra. Laura Martín',
    date: 'Lunes, 11 de enero',
    time: '10:30',
    place: 'Clínica Dental Centro, consulta 2',
    cancelled: false,
  },
  {
    id: 2,
    specialty: 'Oftalmología',
    doctor: 'Dr. Andrés Gil',
    date: 'Jueves, 21 de enero',
    time: '17:15',
    place: 'Hospital San Rafael, planta 3',
    cancelled: false,
  },
  {
    id: 3,
    specialty: 'Medicina general',
    doctor: 'Dra. Carmen Ruiz',
    date: 'Martes, 2 de febrero',
    time: '09:00',
    place: 'Centro de Salud Norte',
    cancelled: false,
  },
]

// Color pedido para el botón de cancelar: #e11d48, que es exactamente rose-600
// de Tailwind. Blanco sobre rose-600 = 4,7:1 de contraste (cumple WCAG AA).
// El "!" hace que estas clases ganen a las de la variante danger (red-600).
const cancelColor = 'bg-rose-600! hover:bg-rose-700! active:bg-rose-800!'

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: (id: number) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const { specialty, doctor, date, time, place, cancelled } = appointment

  return (
    <li>
      <Card>
        <CardHeader
          icon={<IconCalendarEvent />}
          title={specialty}
          description={doctor}
          action={
            cancelled ? (
              <Badge variant="danger">Cancelada</Badge>
            ) : (
              <Badge variant="success">Confirmada</Badge>
            )
          }
        />

        <ul className="mt-4 flex flex-col gap-2 text-sm text-gray-700">
          <li className="flex items-center gap-2">
            <IconCalendarEvent className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
            {date}
          </li>
          <li className="flex items-center gap-2">
            <IconClock className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
            {time}
          </li>
          <li className="flex items-center gap-2">
            <IconMapPin className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
            {place}
          </li>
        </ul>

        {!cancelled && (
          <CardFooter>
            {confirming ? (
              // Pedimos confirmación: cancelar una cita por error es fácil y molesto de deshacer.
              <div
                role="group"
                aria-label={`Confirmar cancelación de la cita de ${specialty}`}
                className="flex w-full flex-wrap items-center justify-end gap-3"
              >
                <p className="mr-auto text-sm font-medium text-gray-900">
                  ¿Seguro que quieres cancelar esta cita?
                </p>
                <Button variant="secondary" onClick={() => setConfirming(false)}>
                  No, mantenerla
                </Button>
                <Button
                  variant="danger"
                  className={cancelColor}
                  onClick={() => onCancel(appointment.id)}
                >
                  Sí, cancelar
                </Button>
              </div>
            ) : (
              <Button
                variant="danger"
                className={cancelColor}
                iconLeft={<IconCalendarX />}
                onClick={() => setConfirming(true)}
              >
                Cancelar cita
              </Button>
            )}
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
    const appointment = appointments.find((a) => a.id === id)
    setAppointments((list) =>
      list.map((a) => (a.id === id ? { ...a, cancelled: true } : a)),
    )
    if (appointment) {
      setNotice(`Has cancelado la cita de ${appointment.specialty} del ${appointment.date}.`)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Mis citas</h1>
      <p className="mt-1 text-gray-600">Tus próximas consultas.</p>

      {/* aria-live: los lectores de pantalla anuncian la cancelación. */}
      <p aria-live="polite" className="mt-4 text-sm font-medium text-gray-900 empty:hidden">
        {notice}
      </p>

      <ul className="mt-6 flex flex-col gap-4">
        {appointments.map((a) => (
          <AppointmentCard key={a.id} appointment={a} onCancel={cancel} />
        ))}
      </ul>
    </div>
  )
}
