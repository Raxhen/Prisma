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

function checkName(value: string) {
  return value.trim() ? '' : 'Escribe tu nombre'
}

function checkEmail(value: string) {
  if (!value.trim()) return 'Escribe tu correo electrónico'
  return emailPattern.test(value.trim())
    ? ''
    : 'Escribe un correo con @, como nombre@ejemplo.com'
}

export default function Perfil() {
  const [name, setName] = useState('Lucía Martín')
  const [email, setEmail] = useState('lucia@ejemplo.com')
  const [nameError, setNameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [saved, setSaved] = useState(false)

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextNameError = checkName(name)
    const nextEmailError = checkEmail(email)
    setNameError(nextNameError)
    setEmailError(nextEmailError)
    // Si algo está mal, el foco va al primer campo con error, para leerlo y arreglarlo.
    const firstError = nextNameError ? 'perfil-nombre' : nextEmailError ? 'perfil-email' : null
    if (firstError) return document.getElementById(firstError)?.focus()
    setSaved(true)
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col">
      <PageHeader
        heading="Editar perfil"
        description="Cambia cómo te llamamos y dónde te escribimos"
        iconStart={<IconUserCircle />}
      />

      <div className="flex flex-col gap-space-lg p-space-lg">
        <Card>
          <form noValidate onSubmit={save} aria-labelledby="perfil-datos" className="flex flex-col gap-space-lg">
            <CardHeader
              id="perfil-datos"
              heading="Tus datos"
              description="Los usamos para avisarte de tus citas y tu medicación."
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
                onChange={(e) => {
                  setName(e.target.value)
                  setSaved(false)
                  if (nameError) setNameError(checkName(e.target.value))
                }}
                errorMessage={nameError}
              />
              <Input
                id="perfil-email"
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                required
                iconStart={<IconMail />}
                placeholder="nombre@ejemplo.com"
                hint="Te enviaremos aquí los recordatorios."
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setSaved(false)
                  if (emailError) setEmailError(checkEmail(e.target.value))
                }}
                onBlur={() => setEmailError(checkEmail(email))}
                errorMessage={emailError}
              />
            </div>

            <CardFooter>
              <Button type="submit">Guardar cambios</Button>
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
