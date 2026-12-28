import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX } from '@tabler/icons-react'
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
  doctor: string
  cancelled: boolean
}

// Todavía no hay datos de verdad: la pantalla empieza con estas citas de ejemplo.
const initialAppointments: Appointment[] = [
  {
    id: 1,
    specialty: 'Revisión de cardiología',
    when: 'Lunes 11 de enero, 10:30',
    doctor: 'Dra. Martín · Consulta 4',
    cancelled: false,
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    when: 'Jueves 14 de enero, 8:15',
    doctor: 'Laboratorio · Planta baja',
    cancelled: false,
  },
]

export default function Citas() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [toCancel, setToCancel] = useState<Appointment | null>(null)
  const [cancelledName, setCancelledName] = useState<string | null>(null)

  function confirmCancel() {
    if (!toCancel) return
    setAppointments((list) =>
      list.map((a) => (a.id === toCancel.id ? { ...a, cancelled: true } : a)),
    )
    setCancelledName(toCancel.specialty)
    setToCancel(null)
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-space-md p-space-lg">
      {/* Prisma todavía no tiene cabecera de pantalla (ADR-001): el título queda para el lector. */}
      <h1 className="sr-only">Mis citas</h1>

      {cancelledName && (
        <Toast variant="success" onClose={() => setCancelledName(null)}>
          Se ha cancelado la cita: {cancelledName}.
        </Toast>
      )}

      <ul className="flex flex-col gap-space-md">
        {appointments.map((a) => (
          <li key={a.id}>
            <Card variant="outlined">
              <CardHeader
                headingLevel={2}
                iconStart={<IconCalendarEvent />}
                heading={a.specialty}
                description={`${a.when} · ${a.doctor}`}
                action={
                  a.cancelled ? (
                    <Badge variant="neutral">Cancelada</Badge>
                  ) : (
                    <Badge variant="info">Próxima</Badge>
                  )
                }
              />
              {!a.cancelled && (
                <CardFooter>
                  <Button
                    variant="error"
                    iconStart={<IconCalendarX />}
                    onClick={() => setToCancel(a)}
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
        open={toCancel !== null}
        onClose={() => setToCancel(null)}
        heading="¿Cancelar esta cita?"
        description={
          toCancel
            ? `${toCancel.specialty}, ${toCancel.when}. No se puede deshacer.`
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
