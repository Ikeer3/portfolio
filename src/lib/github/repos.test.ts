import { describe, expect, it } from 'vitest'
import { getContent } from '@/content'
import { getRepoOptions } from './repos'

describe('getRepoOptions', () => {
  it('ofrece el portfolio primero y después los repositorios de los proyectos', () => {
    const opciones = getRepoOptions('Ikeer3/portfolio', getContent().projects)
    expect(opciones.map((o) => o.valor)).toEqual([
      'Ikeer3/portfolio',
      'Ikeer3/competicionCochesDAM',
      'Ikeer3/hundirFlota',
      'Ikeer3/moodboardGrid',
    ])
    expect(opciones.map((o) => o.etiqueta)).toEqual([
      'portfolio',
      'competicionCochesDAM',
      'hundirFlota',
      'moodboardGrid',
    ])
  })

  it('no repite un repositorio que ya está en la lista', () => {
    const proyectos = [
      {
        enlaces: [
          { tipo: 'repo', etiqueta: 'x', url: 'https://github.com/Ikeer3/portfolio' },
        ],
      },
    ] as never
    expect(getRepoOptions('Ikeer3/portfolio', proyectos)).toHaveLength(1)
  })

  it('ignora los enlaces que no son de repositorios de GitHub', () => {
    const proyectos = [
      {
        enlaces: [
          { tipo: 'demo', etiqueta: 'd', url: 'https://github.com/Ikeer3/demo' },
          { tipo: 'repo', etiqueta: 'r', url: 'https://gitlab.com/x/y' },
          { tipo: 'repo', etiqueta: 'r', url: 'https://github.com/Ikeer3' },
          { tipo: 'repo', etiqueta: 'r', url: 'https://github.com/Ikeer3/bueno/' },
        ],
      },
    ] as never
    expect(getRepoOptions('Ikeer3/portfolio', proyectos).map((o) => o.valor)).toEqual([
      'Ikeer3/portfolio',
      'Ikeer3/bueno',
    ])
  })

  it('si el repositorio principal no es válido, se omite en lugar de romper la lista', () => {
    const opciones = getRepoOptions('mal formado', getContent().projects)
    expect(opciones[0]?.valor).toBe('Ikeer3/competicionCochesDAM')
    expect(opciones).toHaveLength(3)
  })
})
