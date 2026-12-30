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
type Errors = Partial<Record<keyof Profile, string>>

// Datos de ejemplo: todavía no hay un servidor del que leer el perfil.
const initialProfile: Profile = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

// Comprobación sencilla: algo, una @, algo, un punto y algo, sin espacios.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ name, email }: Profile): Errors {
  const errors: Errors = {}
  if (!name.trim()) errors.name = 'Escribe tu nombre.'
  if (!email.trim()) {
    errors.email = 'Escribe tu email.'
  } else if (!emailPattern.test(email.trim())) {
    errors.email = 'Este email no es válido. Revisa que tenga @ y un dominio, por ejemplo nombre@correo.com.'
  }
  return errors
}

export default function Perfil() {
  const [saved, setSaved] = useState<Profile>(initialProfile)
  const [form, setForm] = useState<Profile>(initialProfile)
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState(false)

  const hasChanges =
    form.name.trim() !== saved.name || form.email.trim() !== saved.email

  // Los errores se muestran al pulsar «Guardar cambios», no al salir de un campo:
  // si el mensaje apareciera al salir, empujaría el botón hacia abajo justo
  // cuando la persona va a pulsarlo, y el clic se perdería.
  function update(field: keyof Profile, value: string) {
    const next = { ...form, [field]: value }
    setForm(next)
    setSuccess(false)
    // Si ya había un error en este campo, se actualiza mientras se escribe
    // para que desaparezca en cuanto se corrige.
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: validate(next)[field] }))
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)

    // Lleva el foco al primer campo con error para que se vea y se pueda corregir.
    const firstError = (['name', 'email'] as const).find((f) => found[f])
    if (firstError) {
      document.getElementById(`perfil-${firstError}`)?.focus()
      return
    }

    const clean = { name: form.name.trim(), email: form.email.trim() }
    setSaved(clean)
    setForm(clean)
    setSuccess(true)
  }

  function handleCancel() {
    setForm(saved)
    setErrors({})
    setSuccess(false)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Editar perfil</h1>
      <p className="mt-1 text-gray-600">
        Cambia tu nombre o el email con el que te escribimos.
      </p>

      <Card className="mt-6">
        {/* noValidate: usamos nuestros propios mensajes de error, en español y
            debajo de cada campo, en vez de los globos del navegador. */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <Input
            id="perfil-name"
            label="Nombre"
            name="name"
            autoComplete="name"
            required
            icon={<IconUser aria-hidden="true" />}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            error={errors.name}
          />
          <Input
            id="perfil-email"
            label="Email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            icon={<IconMail aria-hidden="true" />}
            hint="Te enviaremos aquí los avisos de tus citas y resultados."
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            error={errors.email}
          />

          {/* role="status": los lectores de pantalla leen el aviso cuando aparece. */}
          {/* Sin aviso, -mt-5 anula el hueco que deja el contenedor vacío. */}
          <div role="status" className={success ? '' : '-mt-5'}>
            {success && (
              <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
                <IconCircleCheck className="size-5 shrink-0" aria-hidden="true" />
                Tus cambios se han guardado.
              </p>
            )}
          </div>

          <CardFooter className="mt-0">
            <Button
              variant="secondary"
              onClick={handleCancel}
              disabled={!hasChanges}
            >
              Cancelar
            </Button>
            <Button type="submit" iconLeft={<IconDeviceFloppy />}>
              Guardar cambios
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
