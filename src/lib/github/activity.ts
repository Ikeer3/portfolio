import { fetchRepoActivity, type FetchFn } from './api'
import { readCache, writeCache } from './cache'
import { FALLBACK_ACTIVITY } from './fallback'
import { parseRepo } from './repo'
import { GithubError, type ResultadoActividad } from './types'

interface Opciones {
  forzar?: boolean // ignora la caché (botón «Reintentar»)
  ahora?: Date
  fetchFn?: FetchFn
}

// Orquesta la obtención de datos: repositorio configurado -> caché de 10 minutos -> API.
// Nunca falla: si algo sale mal devuelve los datos de respaldo indicando la causa.
export async function loadRepoActivity(
  valorRepo: string | undefined,
  { forzar = false, ahora = new Date(), fetchFn }: Opciones = {},
): Promise<ResultadoActividad> {
  const repo = parseRepo(valorRepo)
  if (!repo)
    return { estado: 'respaldo', datos: FALLBACK_ACTIVITY, causa: 'no-configurado' }

  const clave = `${repo.usuario}/${repo.repo}`
  if (!forzar) {
    const guardado = readCache(clave, ahora.getTime())
    if (guardado) return { estado: 'ok', datos: guardado, origen: 'cache' }
  }

  try {
    const datos = await fetchRepoActivity(repo, {
      ahora,
      ...(fetchFn ? { fetchFn } : {}),
    })
    writeCache(clave, datos, ahora.getTime())
    return { estado: 'ok', datos, origen: 'github' }
  } catch (error) {
    const causa = error instanceof GithubError ? error.causa : 'network'
    return { estado: 'respaldo', datos: FALLBACK_ACTIVITY, causa }
  }
}
