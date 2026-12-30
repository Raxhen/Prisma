import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
  IconUserCircle,
} from '@tabler/icons-react'
import { Button, Card, CardFooter, Input } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Editar perfil'

type Profile = { name: string; email: string }
type Errors = Partial<Record<keyof Profile, string>>

// Todavía no hay datos reales: la pantalla arranca con un perfil de ejemplo.
const initialProfile: Profile = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

// Algo antes de la @, algo después y un punto con al menos dos letras al final.
// Sin espacios. Es una comprobación sencilla, no garantiza que el email exista.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate({ name, email }: Profile): Errors {
  const errors: Errors = {}
  if (!name.trim()) {
    errors.name = 'Escribe tu nombre.'
  }
  if (!email.trim()) {
    errors.email = 'Escribe tu email.'
  } else if (!emailPattern.test(email.trim())) {
    errors.email = 'Este email no es válido. Revisa que tenga la forma nombre@ejemplo.com.'
  }
  return errors
}

export default function Perfil() {
  const [profile, setProfile] = useState<Profile>(initialProfile)
  const [errors, setErrors] = useState<Errors>({})
  // Los errores se comprueban al pulsar «Guardar» y, desde ese momento, se
  // actualizan mientras se escribe. No se comprueban al salir del campo: el
  // aviso empujaría el botón hacia abajo y el clic se perdería.
  const [triedToSave, setTriedToSave] = useState(false)
  const [saved, setSaved] = useState(false)

  function update(field: keyof Profile, value: string) {
    const next = { ...profile, [field]: value }
    setProfile(next)
    setSaved(false)
    if (triedToSave) setErrors(validate(next))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTriedToSave(true)
    const found = validate(profile)
    setErrors(found)

    // Lleva al primer campo con error, para corregirlo sin buscarlo.
    const firstError = (['name', 'email'] as const).find((f) => found[f])
    if (firstError) {
      document.getElementById(`perfil-${firstError}`)?.focus()
      return
    }

    setProfile({ name: profile.name.trim(), email: profile.email.trim() })
    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <header className="mb-6 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
          <IconUserCircle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-gray-900">Editar perfil</h1>
          <p className="text-sm text-gray-600">
            Cambia tu nombre y el email donde te escribimos.
          </p>
        </div>
      </header>

      <Card>
        {/* noValidate: usamos nuestros propios mensajes de error, en español y
            con el estilo de Prisma, en vez de los globos del navegador. */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <Input
            id="perfil-name"
            label="Nombre"
            icon={<IconUser />}
            value={profile.name}
            onChange={(e) => update('name', e.target.value)}
            error={errors.name}
            autoComplete="name"
            required
          />
          <Input
            id="perfil-email"
            label="Email"
            type="email"
            inputMode="email"
            icon={<IconMail />}
            value={profile.email}
            onChange={(e) => update('email', e.target.value)}
            error={errors.email}
            hint="Lo usamos para avisarte de tus citas y resultados."
            autoComplete="email"
            required
          />

          {/* role="status": el lector de pantalla lee el aviso cuando aparece. */}
          <div role="status">
            {saved && (
              <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                <IconCircleCheck className="size-5 shrink-0" aria-hidden="true" />
                Cambios guardados.
              </p>
            )}
          </div>

          <CardFooter className="mt-0">
            <Button
              variant="secondary"
              onClick={() => {
                setProfile(initialProfile)
                setErrors({})
                setTriedToSave(false)
                setSaved(false)
              }}
            >
              Descartar cambios
            </Button>
            <Button type="submit" iconLeft={<IconDeviceFloppy />}>
              Guardar
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
