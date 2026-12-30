import { useSyncExternalStore } from 'react'
import type { ComponentType } from 'react'
import TailwindPage from './pages/Tailwind'

// Índice del proyecto: un menú arriba y, debajo, la página que toca según la
// dirección (por ejemplo, #/antes).
//
// Cada archivo de src/screens/ se añade solo al menú. Su nombre es la dirección:
// src/screens/antes.tsx → #/antes. Para cambiar el texto del menú, el archivo
// puede exportar `export const title = '...'`. Sus historias y sus tests no salen en el menú.

type Route = { slug: string; title: string; Component: ComponentType }

type ScreenModule = { default: ComponentType; title?: string }

const screenModules = import.meta.glob<ScreenModule>(
  ['./screens/*.tsx', '!./screens/*.stories.tsx', '!./screens/*.test.tsx'],
  { eager: true },
)

const screens: Route[] = Object.entries(screenModules)
  .map(([path, module]) => {
    const slug = path.replace('./screens/', '').replace('.tsx', '')
    return { slug, title: module.title ?? slug, Component: module.default }
  })
  .sort((a, b) => a.title.localeCompare(b.title, 'es'))

const routes: Route[] = [
  { slug: 'tailwind', title: 'Tailwind', Component: TailwindPage },
  ...screens,
]

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getSlug() {
  return window.location.hash.replace(/^#\/?/, '') || routes[0].slug
}

function App() {
  const slug = useSyncExternalStore(subscribe, getSlug)
  const route = routes.find((r) => r.slug === slug)

  return (
    <div className="flex h-dvh flex-col bg-background-neutral">
      <nav
        aria-label="Pantallas"
        className="shrink-0 overflow-x-auto border-b border-border-neutral bg-background-neutral"
      >
        <ul className="flex items-center gap-space-xs px-space-lg py-space-sm">
          <li className="mr-space-md shrink-0 text-title text-text-neutral-strong">Prisma</li>
          {routes.map((r) => {
            const current = r.slug === route?.slug
            return (
              <li key={r.slug} className="shrink-0">
                <a
                  href={`#/${r.slug}`}
                  aria-current={current ? 'page' : undefined}
                  className={`block rounded-radius-full px-space-lg py-space-sm text-label focus-visible:focus-ring-primary ${
                    current
                      ? 'bg-background-primary text-text-primary-inverse'
                      : 'text-text-neutral hover:bg-background-neutral-hover'
                  }`}
                >
                  {r.title}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* key: al cambiar de página, la nueva empieza desde arriba */}
      <main key={slug} className="min-h-0 flex-1 overflow-y-auto">
        {route ? (
          <route.Component />
        ) : (
          <div className="mx-auto max-w-xl px-space-xl py-space-4xl text-center">
            <h1 className="text-heading text-text-neutral-strong">
              Esta página no existe
            </h1>
            <p className="mt-space-sm text-body text-text-neutral-subtle">
              No hay ninguna pantalla en <code>#/{slug}</code>. Elige una del
              menú.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
