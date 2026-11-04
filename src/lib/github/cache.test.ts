import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CACHE_TTL_MS, readCache, writeCache } from './cache'
import { FALLBACK_ACTIVITY } from './fallback'

const REPO = 'Ikeer3/portfolio'
const AHORA = 1_800_000_000_000

beforeEach(() => window.sessionStorage.clear())

describe('caché de sessionStorage', () => {
  it('guarda y recupera los datos', () => {
    writeCache(REPO, FALLBACK_ACTIVITY, AHORA)
    expect(readCache(REPO, AHORA + 1000)).toEqual(FALLBACK_ACTIVITY)
  })

  it('caduca a los 10 minutos', () => {
    writeCache(REPO, FALLBACK_ACTIVITY, AHORA)
    expect(CACHE_TTL_MS).toBe(600_000)
    expect(readCache(REPO, AHORA + CACHE_TTL_MS)).not.toBeNull()
    expect(readCache(REPO, AHORA + CACHE_TTL_MS + 1)).toBeNull()
  })

  it('cada repositorio tiene su propia entrada', () => {
    writeCache(REPO, FALLBACK_ACTIVITY, AHORA)
    expect(readCache('Ikeer3/otro', AHORA)).toBeNull()
  })

  it('ignora datos corruptos o con forma inesperada', () => {
    const clave = `iker-portfolio:github:${REPO}`
    for (const crudo of [
      'no es json',
      '{"guardadoEn":1}',
      '{"guardadoEn":"x","datos":{}}',
      'null',
    ]) {
      window.sessionStorage.setItem(clave, crudo)
      expect(readCache(REPO, AHORA), crudo).toBeNull()
    }
  })

  it('ignora una marca de tiempo del futuro (relojes desajustados)', () => {
    writeCache(REPO, FALLBACK_ACTIVITY, AHORA + 60_000)
    expect(readCache(REPO, AHORA)).toBeNull()
  })

  it('si el almacenamiento está bloqueado no lanza errores', () => {
    const espia = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    expect(() => writeCache(REPO, FALLBACK_ACTIVITY, AHORA)).not.toThrow()
    espia.mockRestore()
    const lectura = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    expect(readCache(REPO, AHORA)).toBeNull()
    lectura.mockRestore()
  })
})
