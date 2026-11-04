import { describe, expect, it } from 'vitest'
import { FALLBACK_ACTIVITY } from './fallback'
import { parseRepo, repoUrl } from './repo'

describe('parseRepo', () => {
  it('acepta usuario/repositorio y recorta espacios', () => {
    expect(parseRepo('Ikeer3/portfolio')).toEqual({
      usuario: 'Ikeer3',
      repo: 'portfolio',
    })
    expect(parseRepo('  Ikeer3/mi.repo_1  ')).toEqual({
      usuario: 'Ikeer3',
      repo: 'mi.repo_1',
    })
  })

  it('un valor vacío, ausente o mal formado cuenta como repositorio no configurado', () => {
    for (const valor of [
      '',
      '   ',
      undefined,
      null,
      'portfolio',
      'a/b/c',
      'Iker 3/x',
      '/repo',
      'user/',
    ]) {
      expect(parseRepo(valor), String(valor)).toBeNull()
    }
  })

  it('rechaza caracteres que permitirían colar rutas o parámetros en la URL de la API', () => {
    for (const valor of [
      'Ikeer3/portfolio?x=1',
      'Ikeer3/../etc',
      'Ikeer3/a#b',
      'Ikeer3/a%2Fb',
    ]) {
      expect(parseRepo(valor), valor).toBeNull()
    }
  })

  it('construye la dirección del repositorio en GitHub', () => {
    expect(repoUrl({ usuario: 'Ikeer3', repo: 'portfolio' })).toBe(
      'https://github.com/Ikeer3/portfolio',
    )
  })
})

describe('datos de respaldo', () => {
  it('son una instantánea completa y válida', () => {
    expect(FALLBACK_ACTIVITY.rama).toBe('main')
    expect(Number.isNaN(Date.parse(FALLBACK_ACTIVITY.ultimoCommit.fecha))).toBe(false)
    expect(FALLBACK_ACTIVITY.ultimoCommit.mensaje.length).toBeGreaterThan(5)
  })
})
