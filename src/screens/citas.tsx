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
  status: 'confirmed' | 'cancelled'
}

// Todavía no hay datos de verdad: la pantalla usa unas citas de ejemplo.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Dentista',
    doctor: 'Dra. Laura Gómez',
    date: 'Lunes, 12 de enero',
    time: '10:30',
    place: 'Clínica Dental Centro · Consulta 3',
    status: 'confirmed',
  },
  {
    id: 2,
    specialty: 'Oftalmología',
    doctor: 'Dr. Marcos Ruiz',
    date: 'Jueves, 22 de enero',
    time: '17:00',
    place: 'Hospital San Rafael · Planta 2',
    status: 'confirmed',
  },
  {
    id: 3,
    specialty: 'Medicina general',
    doctor: 'Dra. Ana Torres',
    date: 'Martes, 3 de febrero',
    time: '09:15',
    place: 'Centro de Salud Norte',
    status: 'confirmed',
  },
]

// Botón de cancelar cita: rojo #e11d48 (rose-600 en Tailwind) en vez del rojo
// habitual de `danger` (red-600). La `!` del final hace que estos colores ganen
// a los de la variante. Contraste del texto blanco sobre rose-600: 4,7:1 (WCAG AA).
const cancelButtonColors =
  'bg-rose-600! hover:bg-rose-700! active:bg-rose-800! focus-visible:outline-rose-600!'

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: (id: number) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const cancelled = appointment.status === 'cancelled'

  return (
    <li>
      <Card className={cancelled ? 'bg-gray-50' : ''}>
        <CardHeader
          icon={<IconCalendarEvent />}
          title={appointment.specialty}
          description={appointment.doctor}
          action={
            cancelled ? (
              <Badge variant="danger">Cancelada</Badge>
            ) : (
              <Badge variant="success">Confirmada</Badge>
            )
          }
        />

        <dl className="mt-4 flex flex-col gap-2 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <dt>
              <IconClock className="size-4 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Fecha y hora</span>
            </dt>
            <dd>
              {appointment.date} a las {appointment.time}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <IconMapPin className="size-4 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Lugar</span>
            </dt>
            <dd className="wrap-anywhere">{appointment.place}</dd>
          </div>
        </dl>

        {!cancelled && (
          <CardFooter>
            {confirming ? (
              // Pedimos confirmación: cancelar una cita médica por error es fácil
              // y luego cuesta conseguir otra.
              <div
                role="group"
                aria-label="Confirmar cancelación"
                className="flex w-full flex-wrap items-center justify-end gap-3"
              >
                <p className="mr-auto text-sm font-medium text-gray-900">
                  ¿Seguro que quieres cancelar esta cita?
                </p>
                <Button variant="secondary" onClick={() => setConfirming(false)}>
                  No, mantener
                </Button>
                <Button
                  variant="danger"
                  className={cancelButtonColors}
                  iconLeft={<IconCalendarX />}
                  onClick={() => onCancel(appointment.id)}
                >
                  Sí, cancelar
                </Button>
              </div>
            ) : (
              <Button
                variant="danger"
                className={cancelButtonColors}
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

  function cancel(id: number) {
    setAppointments((list) =>
      list.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)),
    )
  }

  const upcoming = appointments.filter((a) => a.status === 'confirmed').length

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      {/* Cabecera escrita a mano: CardHeader siempre usa un h3 y la pantalla necesita un h1. */}
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
          <IconCalendarEvent className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-32">
          <h1 className="text-lg font-semibold text-gray-900">Mis citas</h1>
          {/* aria-live: el lector de pantalla avisa cuando cambia el número de citas. */}
          <p className="text-sm text-gray-600" aria-live="polite">
            {upcoming === 1
              ? 'Tienes 1 cita próxima'
              : `Tienes ${upcoming} citas próximas`}
          </p>
        </div>
      </header>

      <ul className="mt-6 flex flex-col gap-4">
        {appointments.map((a) => (
          <AppointmentCard key={a.id} appointment={a} onCancel={cancel} />
        ))}
      </ul>
    </div>
  )
}
