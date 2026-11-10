// Datos de actividad del repositorio que muestra el popover de Source control
export interface RepoActivity {
  rama: string
  ultimoCommit: {
    mensaje: string // primera línea del mensaje
    fecha: string // ISO 8601
    autor: string | null // quién lo hizo (en proyectos de grupo puede ser otra persona)
    url: string | null
  }
  commitsRecientes: number // commits de los últimos 30 días
  limitado: boolean // true = hay más de los contados (la API devuelve como máximo 100 por página)
}

// Por qué no se pudieron obtener datos reales
export type CausaFallo =
  'rate-limit' | 'not-found' | 'network' | 'invalid' | 'no-configurado'

export class GithubError extends Error {
  readonly causa: Exclude<CausaFallo, 'no-configurado'>

  constructor(causa: Exclude<CausaFallo, 'no-configurado'>, mensaje?: string) {
    super(mensaje ?? causa)
    this.name = 'GithubError'
    this.causa = causa
  }
}

export type ResultadoActividad =
  | { estado: 'ok'; datos: RepoActivity; origen: 'github' | 'cache' }
  | { estado: 'respaldo'; datos: RepoActivity; causa: CausaFallo }
  // Sin datos reales ni instantánea que mostrar (repositorios distintos del principal)
  | { estado: 'sin-datos'; causa: CausaFallo }
