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

// Un correo válido: algo, una @, algo, un punto y algo, sin espacios.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Devuelve el texto del error del correo, o null si el correo es válido. */
function emailError(value: string): string | null {
  const clean = value.trim()
  if (!clean) return 'Escribe tu correo electrónico'
  if (!EMAIL.test(clean)) return 'Escribe un correo con @ y un punto, como nombre@ejemplo.com'
  return null
}

/** Devuelve el texto del error del nombre, o null si el nombre es válido. */
function nameError(value: string): string | null {
  return value.trim() ? null : 'Escribe tu nombre'
}

export default function Perfil() {
  const [name, setName] = useState('Lucía Martín')
  const [email, setEmail] = useState('lucia.martin@ejemplo.com')
  // Los errores solo salen después de intentar guardar o al salir del campo.
  const [nameMsg, setNameMsg] = useState<string | null>(null)
  const [emailMsg, setEmailMsg] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const nErr = nameError(name)
    const eErr = emailError(email)
    setNameMsg(nErr)
    setEmailMsg(eErr)
    if (nErr || eErr) {
      setSaved(false)
      // Lleva el foco al primer campo con error, para que se oiga y se pueda corregir.
      document.getElementById(nErr ? 'perfil-nombre' : 'perfil-email')?.focus()
      return
    }
    // Todavía no hay servidor: guardar solo enseña el aviso.
    setSaved(true)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-space-lg">
      <PageHeader
        heading="Mi perfil"
        description="Cambia tu nombre y el correo donde te llegan los avisos"
        iconStart={<IconUserCircle />}
      />

      <form noValidate onSubmit={submit} className="px-space-md">
        <Card>
          <CardHeader
            heading="Datos personales"
            description="Los usamos para identificarte y para enviarte avisos de tus citas."
            headingLevel={2}
          />
          <div className="mt-space-lg flex flex-col gap-space-md">
            <Input
              id="perfil-nombre"
              label="Nombre"
              required
              autoComplete="name"
              iconStart={<IconUser />}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (nameMsg) setNameMsg(nameError(e.target.value))
                setSaved(false)
              }}
              onBlur={() => setNameMsg(nameError(name))}
              errorMessage={nameMsg ?? undefined}
            />
            <Input
              id="perfil-email"
              label="Correo electrónico"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              hint="Te enviaremos aquí los recordatorios de tus citas."
              placeholder="nombre@ejemplo.com"
              iconStart={<IconMail />}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (emailMsg) setEmailMsg(emailError(e.target.value))
                setSaved(false)
              }}
              onBlur={() => setEmailMsg(emailError(email))}
              errorMessage={emailMsg ?? undefined}
            />
          </div>
          <CardFooter>
            <Button type="submit">Guardar cambios</Button>
          </CardFooter>
        </Card>
      </form>

      {saved && (
        <div className="fixed right-4 bottom-4 left-4 flex justify-end">
          <Toast variant="success" heading="Perfil guardado" onClose={() => setSaved(false)}>
            Tus datos se han actualizado.
          </Toast>
        </div>
      )}
    </div>
  )
}
