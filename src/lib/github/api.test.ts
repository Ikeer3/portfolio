import { describe, expect, it, vi } from 'vitest'
import { fetchRepoActivity } from './api'
import { GithubError } from './types'

const REPO = { usuario: 'Ikeer3', repo: 'portfolio' }
const AHORA = new Date('2026-11-02T12:00:00Z')
const hace = (dias: number) =>
  new Date(AHORA.getTime() - dias * 24 * 3600 * 1000).toISOString()

const json = (cuerpo: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(cuerpo), { status: 200, ...init })

const commit = (dias: number, mensaje = 'feat: algo\n\ncuerpo largo') => ({
  html_url: 'https://github.com/Ikeer3/portfolio/commit/abc',
  commit: {
    message: mensaje,
    author: { name: 'Iker Santos' },
    committer: { date: hace(dias) },
  },
})

// Responde según la URL: la del repositorio y la de sus commits
function simular(repo: unknown, commits: unknown) {
  return vi.fn(async (url: string) =>
    url.includes('/commits') ? json(commits) : json(repo),
  )
}

describe('fetchRepoActivity', () => {
  it('convierte la respuesta en rama, último commit y commits recientes', async () => {
    const fetchFn = simular({ default_branch: 'main' }, [
      commit(0.1),
      commit(3),
      commit(20),
      commit(45),
    ])
    const datos = await fetchRepoActivity(REPO, { fetchFn, ahora: AHORA })
    expect(datos.rama).toBe('main')
    expect(datos.ultimoCommit.mensaje).toBe('feat: algo')
    expect(datos.ultimoCommit.autor).toBe('Iker Santos')
    expect(datos.ultimoCommit.url).toBe('https://github.com/Ikeer3/portfolio/commit/abc')
    expect(datos.commitsRecientes).toBe(3) // el de hace 45 días queda fuera de los 30
    expect(datos.limitado).toBe(false)
  })

  it('pide los datos a la API pública con el repositorio codificado', async () => {
    const fetchFn = simular({ default_branch: 'main' }, [commit(1)])
    await fetchRepoActivity(REPO, { fetchFn, ahora: AHORA })
    const urls = fetchFn.mock.calls.map(([url]) => url)
    expect(urls).toContain('https://api.github.com/repos/Ikeer3/portfolio')
    expect(urls).toContain(
      'https://api.github.com/repos/Ikeer3/portfolio/commits?per_page=100',
    )
  })

  it('si el commit no trae autor, queda como null en lugar de fallar', async () => {
    const sinAutor = {
      html_url: 'u',
      commit: { message: 'x', committer: { date: hace(1) } },
    }
    const datos = await fetchRepoActivity(REPO, {
      fetchFn: simular({ default_branch: 'main' }, [sinAutor]),
      ahora: AHORA,
    })
    expect(datos.ultimoCommit.autor).toBeNull()
  })

  it('si los 100 commits del tope caen dentro del plazo, avisa de que puede haber más', async () => {
    const cien = Array.from({ length: 100 }, (_, i) => commit(i / 10))
    const datos = await fetchRepoActivity(REPO, {
      fetchFn: simular({ default_branch: 'main' }, cien),
      ahora: AHORA,
    })
    expect(datos.commitsRecientes).toBe(100)
    expect(datos.limitado).toBe(true)
  })

  it('un 404 significa repositorio inexistente o privado', async () => {
    const fetchFn = vi.fn(async () => new Response('{}', { status: 404 }))
    await expect(fetchRepoActivity(REPO, { fetchFn })).rejects.toMatchObject({
      causa: 'not-found',
    })
  })

  it('un 403 con el límite agotado es rate-limit; sin agotarlo, un error de red', async () => {
    const agotado = vi.fn(
      async () =>
        new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
    )
    await expect(fetchRepoActivity(REPO, { fetchFn: agotado })).rejects.toMatchObject({
      causa: 'rate-limit',
    })
    const prohibido = vi.fn(async () => new Response('{}', { status: 403 }))
    await expect(fetchRepoActivity(REPO, { fetchFn: prohibido })).rejects.toMatchObject({
      causa: 'network',
    })
  })

  it('un 429 es rate-limit', async () => {
    const fetchFn = vi.fn(async () => new Response('{}', { status: 429 }))
    await expect(fetchRepoActivity(REPO, { fetchFn })).rejects.toMatchObject({
      causa: 'rate-limit',
    })
  })

  it('un fallo de red o un 500 se clasifican como network', async () => {
    const caida = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(fetchRepoActivity(REPO, { fetchFn: caida })).rejects.toMatchObject({
      causa: 'network',
    })
    const error500 = vi.fn(async () => new Response('{}', { status: 500 }))
    await expect(fetchRepoActivity(REPO, { fetchFn: error500 })).rejects.toMatchObject({
      causa: 'network',
    })
  })

  it('respuestas con otra forma o sin commits son inválidas, no rompen nada', async () => {
    const casos: Array<[unknown, unknown]> = [
      [{}, [commit(1)]],
      [{ default_branch: 'main' }, []],
      [{ default_branch: 'main' }, { message: 'no es una lista' }],
      [{ default_branch: 'main' }, [{ commit: {} }]],
      [{ default_branch: 7 }, [commit(1)]],
    ]
    for (const [repo, commits] of casos) {
      await expect(
        fetchRepoActivity(REPO, { fetchFn: simular(repo, commits), ahora: AHORA }),
      ).rejects.toBeInstanceOf(GithubError)
    }
  })

  it('un JSON roto es inválido', async () => {
    const fetchFn = vi.fn(async () => new Response('<html>', { status: 200 }))
    await expect(fetchRepoActivity(REPO, { fetchFn })).rejects.toMatchObject({
      causa: 'invalid',
    })
  })

  it('si GitHub tarda demasiado, aborta la petición', async () => {
    vi.useFakeTimers()
    const fetchFn = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolver, rechazar) => {
          init?.signal?.addEventListener('abort', () =>
            rechazar(new DOMException('abortada', 'AbortError')),
          )
        }),
    )
    const promesa = fetchRepoActivity(REPO, { fetchFn, timeoutMs: 5000 })
    const resultado = expect(promesa).rejects.toMatchObject({ causa: 'network' })
    await vi.advanceTimersByTimeAsync(5000)
    await resultado
    vi.useRealTimers()
  })
})
