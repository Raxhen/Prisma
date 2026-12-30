import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import {
  IconCheck,
  IconMail,
  IconUser,
  IconUserCircle,
} from '@tabler/icons-react'
import { Button, Card, Input } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Editar perfil'

type Profile = { name: string; email: string }

// Todavía no hay una cuenta de verdad: la pantalla empieza con estos datos.
const initialProfile: Profile = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

// Comprobación sencilla: algo antes de la @, algo después y un punto en el dominio.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateName(name: string) {
  return name.trim() ? undefined : 'Escribe tu nombre.'
}

function validateEmail(email: string) {
  const clean = email.trim()
  if (!clean) return 'Escribe tu email.'
  if (!emailPattern.test(clean)) {
    return 'Este email no es válido. Revisa que tenga una @ y un dominio, por ejemplo nombre@ejemplo.com.'
  }
  return undefined
}

export default function Perfil() {
  const [saved, setSaved] = useState<Profile>(initialProfile)
  const [name, setName] = useState(initialProfile.name)
  const [email, setEmail] = useState(initialProfile.email)
  // Los errores se enseñan a partir del primer intento de guardar y, desde ese
  // momento, se actualizan mientras se escribe. No salen al salir del campo:
  // si salieran, el mensaje empujaría hacia abajo el botón Guardar justo cuando
  // la persona va a pulsarlo, y el clic se perdería.
  const [triedToSave, setTriedToSave] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const nameId = useId()
  const emailId = useId()

  const nameError = triedToSave ? validateName(name) : undefined
  const emailError = triedToSave ? validateEmail(email) : undefined
  const hasChanges = name.trim() !== saved.name || email.trim() !== saved.email

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTriedToSave(true)
    const errors = { name: validateName(name), email: validateEmail(email) }

    // Si hay un error, el cursor va al primer campo que hay que corregir.
    const firstWrong = errors.name ? nameId : errors.email ? emailId : null
    if (firstWrong) {
      document.getElementById(firstWrong)?.focus()
      return
    }

    const clean = { name: name.trim(), email: email.trim() }
    setSaved(clean)
    setName(clean.name)
    setEmail(clean.email)
    setJustSaved(true)
  }

  function handleCancel() {
    setName(saved.name)
    setEmail(saved.email)
    setTriedToSave(false)
    setJustSaved(false)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
          <IconUserCircle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-32">
          <h1 className="text-2xl font-semibold text-gray-900">
            Editar perfil
          </h1>
          <p className="text-sm text-gray-600">
            Cambia tu nombre y el email con el que te escribimos.
          </p>
        </div>
      </header>

      <Card className="mt-6">
        {/* noValidate: el navegador no enseña sus propios avisos; usamos los nuestros,
            que se ven igual en todos los navegadores y están en español. */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5"
        >
          <Input
            id={nameId}
            label="Nombre"
            icon={<IconUser />}
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setJustSaved(false)
            }}
            error={nameError}
            autoComplete="name"
            required
          />
          <Input
            id={emailId}
            label="Email"
            type="email"
            inputMode="email"
            icon={<IconMail />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setJustSaved(false)
            }}
            error={emailError}
            hint="Aquí te enviaremos los avisos de tus citas."
            autoComplete="email"
            spellCheck={false}
            required
          />

          {/* role="status": el lector de pantalla anuncia que se ha guardado. */}
          <p role="status" className="min-h-6 text-sm text-emerald-800">
            {justSaved && (
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="size-4" aria-hidden="true" />
                Cambios guardados.
              </span>
            )}
          </p>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variant="secondary"
              onClick={handleCancel}
              disabled={!hasChanges}
            >
              Cancelar
            </Button>
            <Button type="submit">Guardar cambios</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
