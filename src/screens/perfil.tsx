import { useState } from 'react'
import type { FormEvent } from 'react'
import { IconDeviceFloppy, IconMail, IconUser, IconUserCircle } from '@tabler/icons-react'
import {
  Button,
  Card,
  CardFooter,
  CardHeader,
  Input,
  PageHeader,
  Toast,
} from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Perfil'

// Un correo válido tiene algo antes de la @, algo después y un punto en el dominio.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = { name?: string; email?: string }

function validate(name: string, email: string): Errors {
  const errors: Errors = {}
  if (!name.trim()) errors.name = 'Escribe tu nombre'
  if (!email.trim()) errors.email = 'Escribe tu correo electrónico'
  else if (!emailPattern.test(email.trim()))
    errors.email = 'Escribe un correo con @, como nombre@ejemplo.com'
  return errors
}

export default function Perfil() {
  const [name, setName] = useState('Lucía Martín')
  const [email, setEmail] = useState('lucia.martin@ejemplo.com')
  const [errors, setErrors] = useState<Errors>({})
  // Después del primer intento de guardar, los errores se ponen al día mientras se escribe.
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(name, email)
    setErrors(found)
    setSubmitted(true)
    // El foco va al primer campo con error, para que el lector de pantalla lea el mensaje.
    if (found.name) {
      setSaved(false)
      document.getElementById('perfil-nombre')?.focus()
      return
    }
    if (found.email) {
      setSaved(false)
      document.getElementById('perfil-email')?.focus()
      return
    }
    setSaved(true)
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <PageHeader
        heading="Perfil"
        description="Cambia tu nombre y tu correo electrónico"
        iconStart={<IconUserCircle />}
      />

      <div className="flex flex-col gap-space-lg px-space-lg py-space-xl">
        <Card>
          <form noValidate onSubmit={handleSubmit}>
            <CardHeader
              heading="Tus datos"
              description="Los usamos para avisarte de tus citas"
              headingLevel={2}
            />
            <div className="flex flex-col gap-space-lg">
              <Input
                id="perfil-nombre"
                label="Nombre"
                autoComplete="name"
                required
                iconStart={<IconUser />}
                value={name}
                errorMessage={errors.name}
                onChange={(e) => {
                  setName(e.target.value)
                  setSaved(false)
                  if (submitted) setErrors(validate(e.target.value, email))
                }}
              />
              <Input
                id="perfil-email"
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                required
                iconStart={<IconMail />}
                placeholder="nombre@ejemplo.com"
                hint="Te enviaremos aquí los recordatorios"
                value={email}
                errorMessage={errors.email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setSaved(false)
                  if (submitted) setErrors(validate(name, e.target.value))
                }}
              />
            </div>
            <CardFooter>
              <Button type="submit" iconStart={<IconDeviceFloppy />}>
                Guardar cambios
              </Button>
            </CardFooter>
          </form>
        </Card>

        {saved && (
          <Toast variant="success" onClose={() => setSaved(false)}>
            Perfil guardado
          </Toast>
        )}
      </div>
    </div>
  )
}
