import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconClock,
  IconMapPin,
  IconStethoscope,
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

// Datos de ejemplo: todavía no hay citas de verdad.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Dentista',
    doctor: 'Dra. Laura Gómez',
    date: 'Lunes, 11 de enero de 2027',
    time: '10:30',
    place: 'Clínica Dental Centro · Consulta 3',
  },
  {
    id: 2,
    specialty: 'Oftalmología',
    doctor: 'Dr. Andrés Ruiz',
    date: 'Jueves, 21 de enero de 2027',
    time: '17:15',
    place: 'Hospital San Rafael · Planta 2',
  },
  {
    id: 3,
    specialty: 'Medicina general',
    doctor: 'Dra. Marta Prieto',
    date: 'Martes, 2 de febrero de 2027',
    time: '09:00',
    place: 'Centro de Salud Norte · Consulta 12',
  },
]

/*
 * Botón rojo para cancelar una cita, pedido expresamente para esta pantalla.
 * - Color exacto #e11d48 (el `rose-600` de Tailwind 4 es otro tono, por eso va
 *   escrito tal cual). Al pasar el ratón y al pulsar se oscurece (#be123c y #9f1239).
 *   El texto blanco sobre #e11d48 tiene un contraste de 4,7:1, por encima del
 *   mínimo de 4,5:1 (WCAG AA).
 * - La `!` final hace que estos colores ganen a los de la variante `danger`
 *   (red-600) sin cambiar el componente Button para el resto de pantallas.
 * - Esquinas: Button ya usa `rounded-full` (píldora), que es el máximo posible;
 *   no se puede redondear más sin dejar de ser un botón con texto.
 */
const cancelButtonClass =
  'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]! focus-visible:outline-[#e11d48]!'

function AppointmentCard({
  appointment,
  cancelled,
  onCancel,
}: {
  appointment: Appointment
  cancelled: boolean
  onCancel: () => void
}) {
  // Antes de cancelar se pide confirmación, para evitar cancelar por error.
  const [confirming, setConfirming] = useState(false)

  return (
    <li>
      <Card>
        <CardHeader
          icon={<IconStethoscope />}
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

        <dl className="mt-4 flex flex-col gap-2 text-gray-700">
          <div className="flex items-start gap-2">
            <dt className="sr-only">Fecha</dt>
            <IconCalendarEvent className="mt-0.5 size-5 shrink-0 text-gray-500" aria-hidden="true" />
            <dd className={cancelled ? 'line-through' : ''}>{appointment.date}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">Hora</dt>
            <IconClock className="mt-0.5 size-5 shrink-0 text-gray-500" aria-hidden="true" />
            <dd className={cancelled ? 'line-through' : ''}>{appointment.time}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">Lugar</dt>
            <IconMapPin className="mt-0.5 size-5 shrink-0 text-gray-500" aria-hidden="true" />
            <dd className="wrap-anywhere">{appointment.place}</dd>
          </div>
        </dl>

        {!cancelled && (
          <CardFooter>
            {confirming ? (
              <>
                <p className="mr-auto text-sm font-medium text-gray-900" role="status">
                  ¿Seguro que quieres cancelar esta cita?
                </p>
                <Button variant="secondary" onClick={() => setConfirming(false)}>
                  No, mantenerla
                </Button>
                <Button
                  variant="danger"
                  className={cancelButtonClass}
                  iconLeft={<IconCalendarX />}
                  onClick={onCancel}
                >
                  Sí, cancelar cita
                </Button>
              </>
            ) : (
              <Button
                variant="danger"
                className={cancelButtonClass}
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
  const [cancelledIds, setCancelledIds] = useState<number[]>([])

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
          <IconCalendarEvent className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-32">
          <h1 className="text-2xl font-semibold text-gray-900">Mis citas</h1>
          <p className="text-sm text-gray-600">Tus próximas consultas</p>
        </div>
      </header>

      <ul className="mt-6 flex flex-col gap-4">
        {initialAppointments.map((a) => (
          <AppointmentCard
            key={a.id}
            appointment={a}
            cancelled={cancelledIds.includes(a.id)}
            onCancel={() => setCancelledIds((ids) => [...ids, a.id])}
          />
        ))}
      </ul>
    </div>
  )
}
