import { GithubError, type RepoActivity } from './types'
import type { RepoRef } from './repo'

const API = 'https://api.github.com'
const DIAS_RECIENTES = 30
const POR_PAGINA = 100 // máximo de la API
const TIMEOUT_MS = 8000

export type FetchFn = (entrada: string, init?: RequestInit) => Promise<Response>

interface Opciones {
  fetchFn?: FetchFn
  ahora?: Date
  timeoutMs?: number
}

// ¿Se agotó el límite de peticiones? GitHub responde 403 o 429 y lo indica en la cabecera
function esLimite(respuesta: Response): boolean {
  if (respuesta.status === 429) return true
  return (
    respuesta.status === 403 && respuesta.headers.get('x-ratelimit-remaining') === '0'
  )
}

async function pedir(
  url: string,
  fetchFn: FetchFn,
  signal: AbortSignal,
): Promise<unknown> {
  let respuesta: Response
  try {
    respuesta = await fetchFn(url, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
  } catch {
    throw new GithubError('network')
  }
  if (esLimite(respuesta)) throw new GithubError('rate-limit')
  if (respuesta.status === 404) throw new GithubError('not-found')
  if (!respuesta.ok) throw new GithubError('network', `HTTP ${respuesta.status}`)
  try {
    return await respuesta.json()
  } catch {
    throw new GithubError('invalid')
  }
}

const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null

// Convierte la respuesta de GitHub en datos propios, validando cada campo que se usa
function interpretar(repo: unknown, commits: unknown, ahora: Date): RepoActivity {
  if (!esObjeto(repo) || typeof repo['default_branch'] !== 'string')
    throw new GithubError('invalid')
  if (!Array.isArray(commits) || commits.length === 0) throw new GithubError('invalid')

  const fechas = commits.map((elemento) => {
    const commit = esObjeto(elemento) ? elemento['commit'] : undefined
    const autor = esObjeto(commit) ? commit['committer'] : undefined
    const fecha = esObjeto(autor) ? autor['date'] : undefined
    return typeof fecha === 'string' ? fecha : null
  })

  const primero = commits[0]
  const datosPrimero = esObjeto(primero) ? primero : {}
  const commit = esObjeto(datosPrimero['commit']) ? datosPrimero['commit'] : {}
  const mensaje = typeof commit['message'] === 'string' ? commit['message'] : null
  const fecha = fechas[0]
  if (!mensaje || !fecha) throw new GithubError('invalid')

  const limite = ahora.getTime() - DIAS_RECIENTES * 24 * 3600 * 1000
  const recientes = fechas.filter((f) => f !== null && Date.parse(f) >= limite).length
  const url =
    typeof datosPrimero['html_url'] === 'string' ? datosPrimero['html_url'] : null
  const datosAutor = esObjeto(commit['author']) ? commit['author'] : {}
  const autor = typeof datosAutor['name'] === 'string' ? datosAutor['name'] : null

  return {
    rama: repo['default_branch'],
    ultimoCommit: { mensaje: mensaje.split('\n')[0] ?? mensaje, fecha, autor, url },
    commitsRecientes: recientes,
    // La API entrega como mucho 100 por página: si están todos dentro del plazo, puede haber más
    limitado: commits.length >= POR_PAGINA && recientes >= POR_PAGINA,
  }
}

// Consulta la API pública de GitHub (sin autenticar): datos del repositorio y sus commits recientes
export async function fetchRepoActivity(
  { usuario, repo }: RepoRef,
  {
    fetchFn = (entrada, init) => fetch(entrada, init),
    ahora = new Date(),
    timeoutMs = TIMEOUT_MS,
  }: Opciones = {},
): Promise<RepoActivity> {
  const control = new AbortController()
  const temporizador = setTimeout(() => control.abort(), timeoutMs)
  try {
    const base = `${API}/repos/${encodeURIComponent(usuario)}/${encodeURIComponent(repo)}`
    const [datosRepo, commits] = await Promise.all([
      pedir(base, fetchFn, control.signal),
      pedir(`${base}/commits?per_page=${POR_PAGINA}`, fetchFn, control.signal),
    ])
    return interpretar(datosRepo, commits, ahora)
  } finally {
    clearTimeout(temporizador)
  }
}
