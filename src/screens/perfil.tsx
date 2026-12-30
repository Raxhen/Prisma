import { useState } from 'react'
import type { FormEvent } from 'react'
import { IconMail, IconUser, IconUserCircle } from '@tabler/icons-react'
import { Button, Card, CardFooter, CardHeader, Input, PageHeader, Toast } from '@/components'

/** Nombre de la pantalla en el menú. */
export const title = 'Editar perfil'

// Un correo válido: algo, una @, algo, un punto y algo, sin espacios.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function nameError(name: string) {
  return name.trim() ? undefined : 'Escribe tu nombre'
}

function emailError(email: string) {
  if (!email.trim()) return 'Escribe tu correo electrónico'
  return EMAIL.test(email.trim())
    ? undefined
    : 'Escribe un correo con @, como nombre@ejemplo.com'
}

export default function Perfil() {
  const [name, setName] = useState('Lucía Martín')
  const [email, setEmail] = useState('lucia@ejemplo.com')
  // Los errores solo salen después de intentar guardar, no mientras se escribe la primera vez.
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)

  const errors = submitted
    ? { name: nameError(name), email: emailError(email) }
    : { name: undefined, email: undefined }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setSaved(false)
    const form = event.currentTarget
    if (nameError(name)) {
      form.querySelector<HTMLInputElement>('input[name="name"]')?.focus()
      return
    }
    if (emailError(email)) {
      form.querySelector<HTMLInputElement>('input[name="email"]')?.focus()
      return
    }
    setSaved(true)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      <PageHeader
        heading="Editar perfil"
        description="Tus datos de contacto"
        iconStart={<IconUserCircle />}
      />

      <div className="flex flex-col gap-space-lg p-space-lg">
        <Card>
          <form noValidate onSubmit={handleSubmit} aria-labelledby="perfil-datos">
            <CardHeader
              id="perfil-datos"
              heading="Datos personales"
              description="Los usamos para avisarte de tus citas."
              headingLevel={2}
            />
            <div className="mt-space-lg flex flex-col gap-space-md">
              <Input
                label="Nombre"
                name="name"
                autoComplete="name"
                required
                iconStart={<IconUser />}
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setSaved(false)
                }}
                errorMessage={errors.name}
              />
              <Input
                label="Correo electrónico"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nombre@ejemplo.com"
                iconStart={<IconMail />}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setSaved(false)
                }}
                errorMessage={errors.email}
              />
            </div>
            <CardFooter>
              <Button type="submit">Guardar cambios</Button>
            </CardFooter>
          </form>
        </Card>

        {saved && (
          <Toast variant="success" heading="Perfil guardado" onClose={() => setSaved(false)}>
            Hemos guardado tu nombre y tu correo electrónico.
          </Toast>
        )}
      </div>
    </div>
  )
}
