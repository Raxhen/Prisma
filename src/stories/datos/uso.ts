// Lógica de la página Datos/Uso de Storybook. Solo lee la lista audits de
// metrics/metrics.json, que escribe la skill ds-audit (.claude/skills/ds-audit/SKILL.md) en
// cada auditoría. Las explicaciones de este archivo repiten cómo pone las notas esa skill
// (su paso 8): si cambia la skill, cambia también su explicación.

export type Gravedad = 'critico' | 'aviso' | 'info'
export type Categoria = 'uso' | 'html' | 'tokens' | 'reglas' | 'duplicados'
export type Nota = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
export type Friccion = 'falta documentación' | 'API confusa' | 'falta un componente'
export type Cuenta = Record<Gravedad, number>

export interface Hallazgo {
  id: string
  category: Categoria
  /** Archivo y línea, como src/screens/antes.tsx:67. */
  location: string
  severity: Gravedad
  /** El componente al que pertenece, o null si no es de ninguno. */
  component: string | null
  summary: string
  fix: string
  /** null en los de info, que no cuentan en la fricción. */
  friction: Friccion | null
}

export interface Sitio {
  file: string
  count: number
}

export interface UsoPieza {
  screens: Sitio[]
  inside: { component: string; count: number }[]
  /** Otras páginas de la app que no son pantallas, como src/pages/Tailwind.tsx. */
  pages: Sitio[]
}

export interface UsoComponente {
  scope: 'general' | 'specific'
  /** true si no lo usa ninguna pantalla, ni directamente ni dentro de otro componente. */
  unused: boolean
  pieces: Record<string, UsoPieza>
}

export interface Auditoria {
  date: string
  commit: string
  grades: Record<Categoria | 'global', Nota>
  findings: Cuenta
  byCategory: Record<Categoria, Cuenta>
  screens: Record<string, { percent: number; prisma: number; handmade: number; structure: number }>
  components: Record<string, Cuenta>
  usage: Record<string, UsoComponente>
  items: Hallazgo[]
}

export interface ConAuditorias {
  audits?: Auditoria[]
}

// ------------------------------------------------------------------ nombres y explicaciones

const NOTA_POR_HALLAZGOS =
  'A si no tiene ningún crítico ni aviso; B con 1 o 2 avisos; C con 3 o más; D con 1 crítico; E con 2 o 3; F con 4 o más. Los de info no bajan la nota.'

export const CATEGORIAS: { clave: Categoria; nombre: string; como: string }[] = [
  {
    clave: 'uso',
    nombre: 'Uso de componentes',
    como: `Los componentes y las piezas que no usa ninguna pantalla: aviso si su contrato dice que son para cualquier pantalla (general), e info si son para una sola (specific) o si es una pieza. ${NOTA_POR_HALLAZGOS}`,
  },
  {
    clave: 'html',
    nombre: 'Componentes frente a HTML hecho a mano',
    como: `Cada elemento de una pantalla hecho a mano, con color, texto, borde, radio o sombra propios. ${NOTA_POR_HALLAZGOS} Además, cuenta el porcentaje de todas las pantallas juntas (A con el 90 % o más, y una letra menos por cada 10 puntos), y la nota es la peor de las dos.`,
  },
  {
    clave: 'tokens',
    nombre: 'Tokens',
    como: `Las clases que apuntan a un token que no existe en tokens/tokens.json: Tailwind no les da ningún estilo y nadie se entera. Cada una es un crítico. ${NOTA_POR_HALLAZGOS}`,
  },
  {
    clave: 'reglas',
    nombre: 'Reglas de uso',
    como: `Lo que pasa los checks, pero se salta el neverUseFor, las guidelines o el content de un contrato, o las reglas de uso de tokens/README.md. ${NOTA_POR_HALLAZGOS}`,
  },
  {
    clave: 'duplicados',
    nombre: 'Duplicados',
    como: `El HTML que imita un componente que existe, los componentes hechos dentro de una pantalla y los componentes de Prisma con estilos pisados. Si la imitación se puede pulsar, es un crítico. ${NOTA_POR_HALLAZGOS}`,
  },
]

export const NOTA_GLOBAL =
  'Cada nota pasa a puntos (A = 5, B = 4, C = 3, D = 2, E = 1 y F = 0), se hace la media de las cinco categorías y se redondea hacia abajo. Si alguna categoría tiene una F, la global no puede ser mejor que una D.'

export const GRAVEDADES: { clave: Gravedad; nombre: string; variante: 'error' | 'warning' | 'info'; como: string }[] = [
  {
    clave: 'critico',
    nombre: 'Crítico',
    variante: 'error',
    como: 'Rompe algo o confunde a quien usa la app: un token que no existe, una imitación que se puede pulsar, un estilo pisado que cambia el color o algo que el contrato prohíbe.',
  },
  {
    clave: 'aviso',
    nombre: 'Aviso',
    variante: 'warning',
    como: 'Se aparta de Prisma sin romper nada: HTML hecho a mano, una imitación que no se pulsa, un componente general sin usar o una regla de uso saltada.',
  },
  {
    clave: 'info',
    nombre: 'Info',
    variante: 'info',
    como: 'Para saberlo, sin que haga falta arreglarlo ahora: un componente o una pieza que todavía no usa ninguna pantalla, o un detalle pequeño hecho a mano.',
  },
]

export const FRICCION: Record<Friccion, string> = {
  'falta documentación': 'el contrato no dice cuándo se usa, o dice algo que ya no es cierto',
  'API confusa': 'las props o los valores llevan a error, o falta una variante',
  'falta un componente': 'se hace a mano porque Prisma no tiene un componente para eso',
}

// ------------------------------------------------------------------ cálculos

/** La auditoría más reciente, o null si todavía no se ha pasado la skill ds-audit. */
export function ultimaAuditoria(m: ConAuditorias): Auditoria | null {
  const lista = m.audits ?? []
  return lista.length ? [...lista].sort((a, b) => a.date.localeCompare(b.date)).at(-1)! : null
}

/** Las veces que aparece una pieza en el código, sumando todos sus sitios. */
export function vecesPieza(p: UsoPieza): number {
  return [...p.screens, ...p.inside, ...p.pages].reduce((n, s) => n + s.count, 0)
}

/** Los componentes y las piezas que no usa ninguna pantalla, ni dentro de otro componente. */
export function sinUsar(usage: Record<string, UsoComponente>): { componente: string; pieza: string; scope: UsoComponente['scope'] }[] {
  const out: { componente: string; pieza: string; scope: UsoComponente['scope'] }[] = []
  for (const [componente, u] of Object.entries(usage)) {
    for (const [pieza, p] of Object.entries(u.pieces)) {
      const enPantalla = pieza === componente ? !u.unused : p.screens.length > 0
      if (!enPantalla) out.push({ componente, pieza, scope: u.scope })
    }
  }
  return out
}

/** La fricción: cada componente con sus hallazgos que no son de info, de más a menos. */
export function friccion(items: Hallazgo[]): { componente: string; hallazgos: Hallazgo[] }[] {
  const grupos = new Map<string, Hallazgo[]>()
  for (const h of items) {
    if (h.severity === 'info') continue
    const c = h.component ?? 'Sin componente'
    grupos.set(c, [...(grupos.get(c) ?? []), h])
  }
  return [...grupos]
    .map(([componente, hallazgos]) => ({ componente, hallazgos }))
    .sort((a, b) => b.hallazgos.length - a.hallazgos.length || a.componente.localeCompare(b.componente, 'es'))
}

/** Los hallazgos de una gravedad, en el orden del informe. */
export function deGravedad(items: Hallazgo[], g: Gravedad): Hallazgo[] {
  return items.filter((h) => h.severity === g)
}

/** El porcentaje de todas las pantallas juntas: los de Prisma entre los de Prisma más los hechos a mano. */
export function porcentajeTotal(screens: Auditoria['screens']): number | null {
  const s = Object.values(screens)
  const prisma = s.reduce((n, p) => n + p.prisma, 0)
  const total = prisma + s.reduce((n, p) => n + p.handmade, 0)
  return total ? Math.round((100 * prisma) / total) : null
}
