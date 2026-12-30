import { useState } from 'react'
import type { FormEvent } from 'react'
import { IconMail, IconUser, IconUserCircle } from '@tabler/icons-react'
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
export const title = 'Editar perfil'

// Un correo válido tiene algo antes de la @, algo después y un punto en el dominio.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Devuelve el texto del error del nombre, o undefined si está bien. */
function nameError(value: string) {
  return value.trim() ? undefined : 'Escribe tu nombre'
}

/** Devuelve el texto del error del correo, o undefined si está bien. */
function emailError(value: string) {
  const clean = value.trim()
  if (!clean) return 'Escribe tu correo electrónico'
  if (!emailPattern.test(clean)) return 'Escribe un correo con @, como nombre@ejemplo.com'
  return undefined
}

export default function Perfil() {
  const [name, setName] = useState('Lucía Martín')
  const [email, setEmail] = useState('lucia.martin@ejemplo.com')
  // Los errores solo se enseñan cuando la persona sale del campo o pulsa Guardar.
  const [touched, setTouched] = useState({ name: false, email: false })
  const [saved, setSaved] = useState(false)

  const errors = {
    name: touched.name ? nameError(name) : undefined,
    email: touched.email ? emailError(email) : undefined,
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ name: true, email: true })
    if (nameError(name) || emailError(email)) {
      setSaved(false)
      // Lleva el foco al primer campo con error, para que se pueda arreglar enseguida.
      const firstInvalid = nameError(name) ? 'perfil-nombre' : 'perfil-correo'
      document.getElementById(firstInvalid)?.focus()
      return
    }
    setSaved(true)
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-space-lg pb-space-lg">
      <PageHeader
        heading="Editar perfil"
        description="Cambia tu nombre y el correo donde te avisamos"
        iconStart={<IconUserCircle />}
      />

      <form noValidate onSubmit={handleSubmit} className="px-space-lg">
        <Card>
          <CardHeader
            heading="Datos personales"
            description="Los usamos para dirigirnos a ti y enviarte los avisos de tus citas."
            headingLevel={2}
          />
          <div className="mt-space-lg flex flex-col gap-space-md">
            <Input
              id="perfil-nombre"
              label="Nombre"
              iconStart={<IconUser />}
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setSaved(false)
              }}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              errorMessage={errors.name}
            />
            <Input
              id="perfil-correo"
              label="Correo electrónico"
              type="email"
              placeholder="nombre@ejemplo.com"
              hint="Aquí te llegan los avisos de tus citas."
              iconStart={<IconMail />}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setSaved(false)
              }}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              errorMessage={errors.email}
            />
          </div>
          <CardFooter>
            <Button type="submit">Guardar cambios</Button>
          </CardFooter>
        </Card>
      </form>

      {saved && (
        <div className="px-space-lg">
          <Toast variant="success" onClose={() => setSaved(false)}>
            Perfil guardado
          </Toast>
        </div>
      )}
    </div>
  )
}
