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
  cancelled: boolean
}

// Datos de ejemplo: todavía no hay conexión con la agenda real.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Dentista',
    doctor: 'Dra. Laura Martín',
    date: 'Lunes, 11 de enero',
    time: '10:30',
    place: 'Clínica Centro, consulta 4',
    cancelled: false,
  },
  {
    id: 2,
    specialty: 'Oftalmología',
    doctor: 'Dr. Andrés Gil',
    date: 'Jueves, 21 de enero',
    time: '17:00',
    place: 'Hospital Norte, planta 2',
    cancelled: false,
  },
  {
    id: 3,
    specialty: 'Medicina general',
    doctor: 'Dra. Carmen Ruiz',
    date: 'Martes, 2 de febrero',
    time: '09:15',
    place: 'Centro de salud Las Rosas',
    cancelled: false,
  },
]

// Botón de cancelar con el rojo pedido (#e11d48) en vez del `red-600` de la variante
// `danger`. Blanco sobre #e11d48 tiene 4,7:1 de contraste (WCAG AA pide 4,5:1).
// El `!` final hace que estos colores ganen a los de la variante: sin él, cuál se
// aplica depende del orden interno de Tailwind (ver docs/audit.md).
// Las esquinas se quedan en `rounded-full`, como el resto de botones: ya es el
// redondeo máximo (forma de píldora), no se puede redondear más.
const cancelColors =
  'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]!'

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: () => void
}) {
  // Antes de cancelar se pide confirmación, para no anular una cita por error.
  const [confirming, setConfirming] = useState(false)
  const { specialty, doctor, date, time, place, cancelled } = appointment

  return (
    <li>
      <Card className={cancelled ? 'bg-gray-50' : ''}>
        <CardHeader
          icon={<IconStethoscope />}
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

        <dl className="mt-4 flex flex-col gap-2 text-gray-700">
          <div className="flex items-center gap-2">
            <dt>
              <IconCalendarEvent className="size-5 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Día</span>
            </dt>
            <dd>{date}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <IconClock className="size-5 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Hora</span>
            </dt>
            <dd>{time}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <IconMapPin className="size-5 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Lugar</span>
            </dt>
            <dd>{place}</dd>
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
                  className={cancelColors}
                  iconLeft={<IconCalendarX />}
                  onClick={onCancel}
                >
                  Sí, cancelar
                </Button>
              </>
            ) : (
              <Button
                variant="danger"
                className={cancelColors}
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
      list.map((a) => (a.id === id ? { ...a, cancelled: true } : a)),
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Mis citas</h1>
      <p className="mt-1 text-gray-600">Tus próximas consultas.</p>

      <ul className="mt-6 flex flex-col gap-4">
        {appointments.map((a) => (
          <AppointmentCard key={a.id} appointment={a} onCancel={() => cancel(a.id)} />
        ))}
      </ul>
    </div>
  )
}
