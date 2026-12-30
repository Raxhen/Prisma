import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
  IconUserCircle,
} from '@tabler/icons-react'
import { Button, Card, Input } from '../components'

/** Nombre de la pantalla en el menú. */
export const title = 'Editar perfil'

type Profile = { name: string; email: string }
type Errors = Partial<Record<keyof Profile, string>>

// Datos de ejemplo: todavía no hay un servidor del que leer el perfil.
const initialProfile: Profile = {
  name: 'Lucía Martín',
  email: 'lucia.martin@correo.com',
}

// Algo antes de la @, algo después y un punto con al menos dos letras al final.
// Sin espacios. No pretende cubrir todos los casos raros, solo los errores típicos.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validateName(name: string) {
  return name.trim() ? undefined : 'Escribe tu nombre.'
}

function validateEmail(email: string) {
  const clean = email.trim()
  if (!clean) return 'Escribe tu email.'
  if (!emailPattern.test(clean))
    return 'Este email no es válido. Revisa que tenga la forma nombre@correo.com.'
  return undefined
}

function validate(profile: Profile): Errors {
  return {
    name: validateName(profile.name),
    email: validateEmail(profile.email),
  }
}

export default function Perfil() {
  const [saved, setSaved] = useState<Profile>(initialProfile)
  const [form, setForm] = useState<Profile>(initialProfile)
  const [errors, setErrors] = useState<Errors>({})
  const [justSaved, setJustSaved] = useState(false)

  const hasChanges =
    form.name.trim() !== saved.name || form.email.trim() !== saved.email

  function update(field: keyof Profile, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    setJustSaved(false)
    // Si el campo ya tenía un error, se revisa mientras se escribe para que
    // desaparezca en cuanto quede bien.
    if (errors[field]) {
      const check = field === 'name' ? validateName : validateEmail
      setErrors((e) => ({ ...e, [field]: check(value) }))
    }
  }

  // Los campos se revisan al pulsar Guardar, no al salir de ellos: si el error
  // apareciera al salir, empujaría el botón hacia abajo justo mientras se hace
  // clic en él y el clic se perdería.
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    // Si hay errores, se lleva el cursor al primero para corregirlo directamente.
    if (found.name) {
      document.getElementById('perfil-name')?.focus()
      return
    }
    if (found.email) {
      document.getElementById('perfil-email')?.focus()
      return
    }
    const clean = { name: form.name.trim(), email: form.email.trim() }
    setSaved(clean)
    setForm(clean)
    setJustSaved(true)
  }

  function handleCancel() {
    setForm(saved)
    setErrors({})
    setJustSaved(false)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-teal-800">
          <IconUserCircle className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-32">
          <h1 className="text-2xl font-semibold text-gray-900">Editar perfil</h1>
          <p className="text-sm text-gray-600">
            Cambia cómo te llamamos y dónde te escribimos.
          </p>
        </div>
      </header>

      <Card className="mt-6">
        {/* noValidate: el navegador no muestra sus propios avisos; usamos los nuestros,
            que se ven igual en todos los navegadores y están en español. */}
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            id="perfil-name"
            label="Nombre"
            name="name"
            autoComplete="name"
            icon={<IconUser aria-hidden="true" />}
            required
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
            icon={<IconMail aria-hidden="true" />}
            required
            hint="Te enviaremos aquí los avisos de tus citas y resultados."
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            error={errors.email}
          />

          {/* role="status": los lectores de pantalla anuncian el mensaje cuando aparece. */}
          <div role="status">
            {justSaved && (
              <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                <IconCircleCheck className="size-5 shrink-0" aria-hidden="true" />
                Cambios guardados.
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variant="secondary"
              onClick={handleCancel}
              disabled={!hasChanges && !errors.name && !errors.email}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              iconLeft={<IconDeviceFloppy aria-hidden="true" />}
              disabled={!hasChanges}
            >
              Guardar cambios
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
