import type { RepoActivity } from './types'

export const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutos
const PREFIJO = 'iker-portfolio:github:'

interface Entrada {
  guardadoEn: number
  datos: RepoActivity
}

const claveDe = (repo: string) => `${PREFIJO}${repo}`

function esActividad(valor: unknown): valor is RepoActivity {
  if (typeof valor !== 'object' || valor === null) return false
  const dato = valor as Partial<RepoActivity>
  const commit = dato.ultimoCommit
  return (
    typeof dato.rama === 'string' &&
    typeof dato.commitsRecientes === 'number' &&
    typeof dato.limitado === 'boolean' &&
    typeof commit === 'object' &&
    commit !== null &&
    typeof commit.mensaje === 'string' &&
    typeof commit.fecha === 'string' &&
    (typeof commit.autor === 'string' || commit.autor === null) &&
    (typeof commit.url === 'string' || commit.url === null)
  )
}

// Lee los datos guardados si son recientes. Cualquier problema (almacenamiento bloqueado, JSON
// corrupto, forma inesperada, caducado) equivale a «no hay caché».
export function readCache(repo: string, ahora: number): RepoActivity | null {
  try {
    const crudo = window.sessionStorage.getItem(claveDe(repo))
    if (!crudo) return null
    const entrada = JSON.parse(crudo) as Partial<Entrada>
    if (typeof entrada.guardadoEn !== 'number' || !esActividad(entrada.datos)) return null
    if (ahora - entrada.guardadoEn > CACHE_TTL_MS || entrada.guardadoEn > ahora)
      return null
    return entrada.datos
  } catch {
    return null
  }
}

export function writeCache(repo: string, datos: RepoActivity, ahora: number): void {
  try {
    const entrada: Entrada = { guardadoEn: ahora, datos }
    window.sessionStorage.setItem(claveDe(repo), JSON.stringify(entrada))
  } catch {
    // Sin caché: simplemente se consultará de nuevo la próxima vez
  }
}
