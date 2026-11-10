import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadRepoActivity } from './activity'
import { FALLBACK_ACTIVITY } from './fallback'

const AHORA = new Date('2026-11-02T12:00:00Z')
const hace = (dias: number) =>
  new Date(AHORA.getTime() - dias * 24 * 3600 * 1000).toISOString()

const respuestaOk = () =>
  vi.fn(async (url: string) =>
    url.includes('/commits')
      ? new Response(
          JSON.stringify([
            {
              html_url: 'u',
              commit: { message: 'feat: x', committer: { date: hace(1) } },
            },
          ]),
        )
      : new Response(JSON.stringify({ default_branch: 'main' })),
  )

beforeEach(() => window.sessionStorage.clear())

describe('loadRepoActivity', () => {
  it('sin repositorio configurado usa el respaldo y no llama a la API', async () => {
    const fetchFn = respuestaOk()
    for (const valor of [undefined, '', 'sin-barra']) {
      const resultado = await loadRepoActivity(valor, { fetchFn, ahora: AHORA })
      expect(resultado).toEqual({
        estado: 'respaldo',
        datos: FALLBACK_ACTIVITY,
        causa: 'no-configurado',
      })
    }
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('consulta la API, devuelve datos reales y los guarda en la caché', async () => {
    const fetchFn = respuestaOk()
    const resultado = await loadRepoActivity('Ikeer3/portfolio', {
      fetchFn,
      ahora: AHORA,
    })
    expect(resultado).toMatchObject({ estado: 'ok', origen: 'github' })
    expect(fetchFn).toHaveBeenCalledTimes(2)
    expect(
      window.sessionStorage.getItem('iker-portfolio:github:Ikeer3/portfolio'),
    ).not.toBeNull()
  })

  it('una segunda consulta dentro de los 10 minutos sale de la caché sin tocar la red', async () => {
    const fetchFn = respuestaOk()
    await loadRepoActivity('Ikeer3/portfolio', { fetchFn, ahora: AHORA })
    fetchFn.mockClear()
    const segunda = await loadRepoActivity('Ikeer3/portfolio', {
      fetchFn,
      ahora: new Date(AHORA.getTime() + 5 * 60 * 1000),
    })
    expect(segunda).toMatchObject({ estado: 'ok', origen: 'cache' })
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('pasados los 10 minutos vuelve a consultar', async () => {
    const fetchFn = respuestaOk()
    await loadRepoActivity('Ikeer3/portfolio', { fetchFn, ahora: AHORA })
    fetchFn.mockClear()
    await loadRepoActivity('Ikeer3/portfolio', {
      fetchFn,
      ahora: new Date(AHORA.getTime() + 11 * 60 * 1000),
    })
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })

  it('«forzar» ignora la caché', async () => {
    const fetchFn = respuestaOk()
    await loadRepoActivity('Ikeer3/portfolio', { fetchFn, ahora: AHORA })
    fetchFn.mockClear()
    const resultado = await loadRepoActivity('Ikeer3/portfolio', {
      fetchFn,
      ahora: AHORA,
      forzar: true,
    })
    expect(resultado).toMatchObject({ origen: 'github' })
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })

  it('si la API falla devuelve el respaldo con la causa, y no lo guarda en la caché', async () => {
    const casos = [
      [new Response('{}', { status: 404 }), 'not-found'],
      [new Response('{}', { status: 429 }), 'rate-limit'],
      [new Response('{}', { status: 500 }), 'network'],
    ] as const
    for (const [respuesta, causa] of casos) {
      window.sessionStorage.clear()
      const fetchFn = vi.fn(async () => respuesta.clone())
      const resultado = await loadRepoActivity('Ikeer3/portfolio', {
        fetchFn,
        ahora: AHORA,
      })
      expect(resultado).toEqual({ estado: 'respaldo', datos: FALLBACK_ACTIVITY, causa })
      expect(window.sessionStorage.length).toBe(0)
    }
  })

  it('un error inesperado también acaba en el respaldo, nunca en una excepción', async () => {
    const fetchFn = vi.fn(async () => {
      throw new Error('algo raro')
    })
    await expect(
      loadRepoActivity('Ikeer3/portfolio', { fetchFn, ahora: AHORA }),
    ).resolves.toMatchObject({
      estado: 'respaldo',
      causa: 'network',
    })
  })

  it('sin instantánea de respaldo (repositorios distintos del principal) informa de que no hay datos', async () => {
    const fetchFn = vi.fn(async () => new Response('{}', { status: 404 }))
    const resultado = await loadRepoActivity('Ikeer3/hundirFlota', {
      fetchFn,
      ahora: AHORA,
      respaldo: null,
    })
    expect(resultado).toEqual({ estado: 'sin-datos', causa: 'not-found' })
    const sinConfigurar = await loadRepoActivity('sin-barra', {
      fetchFn,
      ahora: AHORA,
      respaldo: null,
    })
    expect(sinConfigurar).toEqual({ estado: 'sin-datos', causa: 'no-configurado' })
  })
})
