import { describe, expect, it } from 'vitest'
import { getContent, getUi } from '@/content'
import { buildSnippet, MIN_QUERY_LENGTH, search } from './engine'
import { buildSearchIndex, type SearchEntry } from './index'

const entrada = (
  fileId: SearchEntry['fileId'],
  texto: string,
  ancla = 'x',
): SearchEntry => ({
  id: `${fileId}:${texto}`,
  fileId,
  ancla,
  seccion: null,
  texto,
})

const resaltado = (partes: { texto: string; resaltado: boolean }[]) =>
  partes.filter((p) => p.resaltado).map((p) => p.texto)

describe('buscador', () => {
  const indice = [
    entrada('about', 'Formación en Desarrollo de Aplicaciones Multiplataforma'),
    entrada('projects', 'Simulador de Carreras de Fórmula 1 en Java'),
    entrada('skills', 'Java — Uso a diario'),
    entrada('home', 'Estudiante de DAM y colaborador de WordPress'),
  ]

  it('no distingue mayúsculas ni tildes, en ninguna dirección', () => {
    expect(search(indice, 'formacion').total).toBe(1)
    expect(search(indice, 'FORMULA').total).toBe(1)
    expect(search(indice, 'fórmula').total).toBe(1)
    expect(search(indice, 'DESARROLLO').grupos[0]?.fileId).toBe('about')
  })

  it('exige todas las palabras, en cualquier orden', () => {
    expect(search(indice, 'java carreras').total).toBe(1)
    expect(search(indice, 'carreras java').total).toBe(1)
    expect(search(indice, 'java inexistente').estado).toBe('vacia')
  })

  it('resalta exactamente lo encontrado, conservando tildes y mayúsculas del original', () => {
    const [hit] = search(indice, 'formacion').grupos[0]!.hits
    expect(resaltado(hit!.partes)).toEqual(['Formación'])
    const [otro] = search(indice, 'FORMULA').grupos[0]!.hits
    expect(resaltado(otro!.partes)).toEqual(['Fórmula'])
  })

  it('resalta todas las apariciones y todas las palabras', () => {
    const respuesta = search([entrada('home', 'Java y más Java con java')], 'java más')
    expect(resaltado(respuesta.grupos[0]!.hits[0]!.partes)).toEqual([
      'Java',
      'más',
      'Java',
      'java',
    ])
  })

  it('una consulta demasiado corta no busca', () => {
    expect(MIN_QUERY_LENGTH).toBe(2)
    expect(search(indice, 'j').estado).toBe('corta')
    expect(search(indice, '   ').estado).toBe('corta')
    expect(search(indice, 'ja').estado).toBe('resultados')
  })

  it('agrupa por archivo en el orden del explorador, no en el del índice', () => {
    const respuesta = search(indice, 'de')
    expect(respuesta.grupos.map((g) => g.fileId)).toEqual(['home', 'about', 'projects'])
    expect(respuesta.archivos).toBe(3)
  })

  it('ordena dentro de un archivo: antes las coincidencias al comienzo de palabra', () => {
    const respuesta = search(
      [entrada('skills', 'Subjava'), entrada('skills', 'Java')],
      'java',
    )
    expect(respuesta.grupos[0]!.hits.map((h) => h.entrada.texto)).toEqual([
      'Java',
      'Subjava',
    ])
  })

  it('no distingue letras combinadas y precompuestas', () => {
    const decompuesto = 'cafe\u0301 con leche'
    const respuesta = search([entrada('home', decompuesto)], 'café')
    expect(respuesta.total).toBe(1)
    expect(resaltado(respuesta.grupos[0]!.hits[0]!.partes)).toEqual(['cafe\u0301'])
  })
})

describe('búsqueda por nombre de sección', () => {
  const indice: SearchEntry[] = [
    { ...entrada('skills', 'Java — Uso a diario'), seccion: 'Lenguajes' },
    { ...entrada('skills', 'MySQL — Uso a diario'), seccion: 'Bases de datos' },
  ]

  it('buscar el nombre de una categoría trae sus elementos', () => {
    const respuesta = search(indice, 'lenguajes')
    expect(respuesta.total).toBe(1)
    expect(respuesta.grupos[0]!.hits[0]!.entrada.texto).toBe('Java — Uso a diario')
  })

  it('resalta la coincidencia en la etiqueta de sección y no en el fragmento', () => {
    const [hit] = search(indice, 'bases datos').grupos[0]!.hits
    expect(resaltado(hit!.seccionPartes!)).toEqual(['Bases', 'datos'])
    expect(resaltado(hit!.partes)).toEqual([])
  })

  it('combina palabras del fragmento y de la sección', () => {
    const respuesta = search(indice, 'mysql datos')
    expect(respuesta.total).toBe(1)
    expect(resaltado(respuesta.grupos[0]!.hits[0]!.partes)).toEqual(['MySQL'])
  })

  it('sin coincidencia en la sección, no hay etiqueta resaltada', () => {
    const [hit] = search(indice, 'java').grupos[0]!.hits
    expect(hit!.seccionPartes).toBeNull()
  })

  it('con el contenido real, «formación» encuentra los hitos del grupo Formación', () => {
    const real = buildSearchIndex(getContent(), getUi())
    const respuesta = search(real, 'formacion')
    expect(respuesta.grupos.some((g) => g.fileId === 'experience')).toBe(true)
  })
})

describe('fragmentos', () => {
  const palabras = Array.from({ length: 40 }, (_, i) => `palabra${i}`)
  const largo = palabras.join(' ')

  it('un texto corto se muestra entero y sin puntos suspensivos', () => {
    const partes = buildSnippet('Hola mundo', [{ inicio: 5, fin: 10 }])
    expect(partes.map((p) => p.texto).join('')).toBe('Hola mundo')
  })

  it('un texto largo se recorta alrededor de la coincidencia, sin cortar palabras', () => {
    const inicio = largo.indexOf('palabra20')
    const partes = buildSnippet(largo, [{ inicio, fin: inicio + 9 }])
    const texto = partes.map((p) => p.texto).join('')
    expect(texto.startsWith('… ')).toBe(true)
    expect(texto.endsWith(' …')).toBe(true)
    expect(texto).toContain('palabra20')
    expect(texto.length).toBeLessThan(largo.length)
    // Ninguna palabra cortada: cada trozo entre espacios es una palabra completa del original
    for (const palabra of texto.replace(/…/g, '').trim().split(/\s+/)) {
      expect(palabras).toContain(palabra)
    }
  })

  it('sin coincidencias devuelve el texto tal cual', () => {
    expect(buildSnippet('Texto', [])).toEqual([{ texto: 'Texto', resaltado: false }])
  })
})

describe('con el contenido real del portfolio', () => {
  const indice = buildSearchIndex(getContent(), getUi())

  it('los fragmentos tienen ids únicos y ancla', () => {
    expect(new Set(indice.map((e) => e.id)).size).toBe(indice.length)
    for (const e of indice) expect(e.ancla, e.id).toBeTruthy()
  })

  it('encuentra un proyecto por su nombre y lo asocia a su tarjeta', () => {
    const respuesta = search(indice, 'hundir')
    expect(respuesta.grupos.map((g) => g.fileId)).toEqual(['projects'])
    expect(respuesta.grupos[0]!.hits[0]!.entrada.ancla).toBe('proyecto-hundir-flota')
  })

  it('encuentra las certificaciones y la tecnología con niveles', () => {
    expect(search(indice, 'pearson').grupos[0]!.fileId).toBe('experience')
    const mysql = search(indice, 'mysql')
    expect(mysql.grupos[0]!.fileId).toBe('skills')
    expect(mysql.grupos[0]!.hits[0]!.entrada.texto).toContain('Uso a diario')
  })

  it('«wordpress» aparece en varios archivos', () => {
    expect(search(indice, 'wordpress').archivos).toBeGreaterThanOrEqual(4)
  })

  it('«sobre mi» (sin tilde) encuentra la página «Sobre mí»', () => {
    const respuesta = search(indice, 'sobre mi')
    expect(respuesta.grupos.some((g) => g.fileId === 'about')).toBe(true)
  })

  it('busca en las descripciones y no solo en los títulos', () => {
    expect(search(indice, 'bento').grupos[0]!.fileId).toBe('projects')
    expect(search(indice, 'catering').grupos[0]!.fileId).toBe('experience')
  })

  it('no indexa texto que no está en el contenido', () => {
    expect(search(indice, 'zzzzqq').estado).toBe('vacia')
  })
})
