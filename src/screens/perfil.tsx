import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
} from '@tabler/icons-react'
import { Button, Card, CardFooter, Input } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Editar perfil'

type Profile = { name: string; email: string }

// Todavía no hay datos de verdad: la pantalla empieza con un perfil de ejemplo.
const initialProfile: Profile = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

// Un email válido tiene algo antes de la @, algo después y un punto en el dominio,
// sin espacios. Es una comprobación sencilla, suficiente para avisar de errores de tecleo.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateName(value: string) {
  return value.trim() ? '' : 'Escribe tu nombre.'
}

function validateEmail(value: string) {
  const clean = value.trim()
  if (!clean) return 'Escribe tu email.'
  if (!emailPattern.test(clean))
    return 'Este email no es válido. Revisa que tenga una @ y un dominio, por ejemplo: nombre@correo.com.'
  return ''
}

export default function Perfil() {
  const [saved, setSaved] = useState<Profile>(initialProfile)
  const [name, setName] = useState(initialProfile.name)
  const [email, setEmail] = useState(initialProfile.email)
  const [nameError, setNameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [justSaved, setJustSaved] = useState(false)

  const changed = name.trim() !== saved.name || email.trim() !== saved.email

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextNameError = validateName(name)
    const nextEmailError = validateEmail(email)
    setNameError(nextNameError)
    setEmailError(nextEmailError)

    // Si hay errores, llevamos el foco al primer campo que falla para que
    // quien usa teclado o lector de pantalla sepa qué corregir.
    const firstError = nextNameError
      ? 'perfil-nombre'
      : nextEmailError
        ? 'perfil-email'
        : null
    if (firstError) return document.getElementById(firstError)?.focus()

    setSaved({ name: name.trim(), email: email.trim() })
    setName(name.trim())
    setEmail(email.trim())
    setJustSaved(true)
  }

  function handleCancel() {
    setName(saved.name)
    setEmail(saved.email)
    setNameError('')
    setEmailError('')
    setJustSaved(false)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Editar perfil</h1>
      <p className="mt-1 text-gray-600">
        Mantén al día tus datos para que podamos avisarte de tus citas y
        recordatorios.
      </p>

      <Card className="mt-6" padding="md">
        {/* noValidate: usamos nuestros propios mensajes de error, más claros que los del navegador. */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-5"
        >
          <Input
            id="perfil-nombre"
            label="Nombre"
            name="name"
            autoComplete="name"
            required
            icon={<IconUser aria-hidden="true" />}
            value={name}
            error={nameError}
            onChange={(e) => {
              setName(e.target.value)
              setJustSaved(false)
              if (nameError) setNameError(validateName(e.target.value))
            }}
          />

          <Input
            id="perfil-email"
            label="Email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            icon={<IconMail aria-hidden="true" />}
            hint="Te enviaremos aquí los recordatorios de tus citas."
            value={email}
            error={emailError}
            onChange={(e) => {
              setEmail(e.target.value)
              setJustSaved(false)
              // Una vez se ha mostrado el error, se actualiza mientras se escribe
              // para que desaparezca en cuanto el email sea correcto.
              if (emailError) setEmailError(validateEmail(e.target.value))
            }}
          />

          {/* role="status": el lector de pantalla anuncia que se ha guardado. */}
          <div role="status" className="empty:-mt-5">
            {justSaved && (
              <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                <IconCircleCheck
                  className="size-5 shrink-0"
                  aria-hidden="true"
                />
                Tus datos se han guardado.
              </p>
            )}
          </div>

          <CardFooter className="mt-0">
            <Button
              variant="secondary"
              onClick={handleCancel}
              disabled={!changed}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              iconLeft={<IconDeviceFloppy aria-hidden="true" />}
              disabled={!changed}
            >
              Guardar cambios
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
