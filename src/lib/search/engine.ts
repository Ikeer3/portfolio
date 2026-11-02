import { FILES, type FileId } from '@/content/files'
import { normalize, normalizeWithMap, type TextoNormalizado } from '../text'
import type { SearchEntry } from './index'

export const MIN_QUERY_LENGTH = 2

// Trozo de un fragmento; los resaltados son las coincidencias con la búsqueda
export interface Parte {
  texto: string
  resaltado: boolean
}

export interface SearchHit {
  entrada: SearchEntry
  puntos: number
  partes: Parte[]
  // Etiqueta de sección con sus coincidencias resaltadas (también se busca en ella)
  seccionPartes: Parte[] | null
}

export interface SearchGroup {
  fileId: FileId
  hits: SearchHit[]
}

export interface SearchResponse {
  estado: 'corta' | 'vacia' | 'resultados'
  grupos: SearchGroup[]
  total: number
  archivos: number
}

interface Rango {
  inicio: number
  fin: number
}

const MARGEN_ANTES = 36
const MARGEN_DESPUES = 90
const ES_LETRA = /[\p{L}\p{N}]/u

function fusionar(rangos: Rango[]): Rango[] {
  const ordenados = [...rangos].sort((a, b) => a.inicio - b.inicio)
  const resultado: Rango[] = []
  for (const rango of ordenados) {
    const ultimo = resultado[resultado.length - 1]
    if (ultimo && rango.inicio <= ultimo.fin) ultimo.fin = Math.max(ultimo.fin, rango.fin)
    else resultado.push({ ...rango })
  }
  return resultado
}

// Recorta el texto alrededor de la primera coincidencia, sin cortar palabras, y lo divide
// en partes normales y resaltadas
export function buildSnippet(texto: string, rangos: Rango[]): Parte[] {
  const primero = rangos[0]
  if (!primero) return [{ texto, resaltado: false }]

  let inicio = Math.max(0, primero.inicio - MARGEN_ANTES)
  let fin = Math.min(texto.length, primero.fin + MARGEN_DESPUES)
  if (inicio > 0) {
    const espacio = texto.indexOf(' ', inicio)
    if (espacio !== -1 && espacio - inicio < 12 && espacio < primero.inicio)
      inicio = espacio + 1
  }
  if (fin < texto.length) {
    const espacio = texto.lastIndexOf(' ', fin)
    if (espacio > fin - 12 && espacio > primero.fin) fin = espacio
  }

  const partes: Parte[] = []
  if (inicio > 0) partes.push({ texto: '… ', resaltado: false })
  let cursor = inicio
  for (const rango of rangos) {
    if (rango.fin <= inicio || rango.inicio >= fin) continue
    const desde = Math.max(rango.inicio, inicio)
    const hasta = Math.min(rango.fin, fin)
    if (desde > cursor)
      partes.push({ texto: texto.slice(cursor, desde), resaltado: false })
    partes.push({ texto: texto.slice(desde, hasta), resaltado: true })
    cursor = hasta
  }
  if (cursor < fin) partes.push({ texto: texto.slice(cursor, fin), resaltado: false })
  if (fin < texto.length) partes.push({ texto: ' …', resaltado: false })
  return partes
}

// Anota en `rangos` cada aparición de la palabra y devuelve su puntuación (0 = no aparece):
// más alta si la primera aparición empieza una palabra que si cae a mitad de otra
function buscarPalabra(
  { norm, inicios, finales }: TextoNormalizado,
  palabra: string,
  rangos: Rango[],
): number {
  let posicion = norm.indexOf(palabra)
  if (posicion === -1) return 0
  const principioDePalabra = posicion === 0 || !ES_LETRA.test(norm[posicion - 1] ?? '')
  while (posicion !== -1) {
    const inicio = inicios[posicion]
    const fin = finales[posicion + palabra.length - 1]
    if (inicio !== undefined && fin !== undefined) rangos.push({ inicio, fin })
    posicion = norm.indexOf(palabra, posicion + palabra.length)
  }
  return principioDePalabra ? 3 : 1
}

// Busca todas las palabras de la consulta (sin distinguir mayúsculas ni tildes) en cada
// fragmento del índice. Resultados agrupados por archivo, en el orden del explorador.
export function search(indice: readonly SearchEntry[], consulta: string): SearchResponse {
  const palabras = normalize(consulta).split(/\s+/).filter(Boolean)
  if (palabras.join('').length < MIN_QUERY_LENGTH) {
    return { estado: 'corta', grupos: [], total: 0, archivos: 0 }
  }

  const porArchivo = new Map<FileId, SearchHit[]>()
  for (const entrada of indice) {
    const texto = normalizeWithMap(entrada.texto)
    const seccion = entrada.seccion ? normalizeWithMap(entrada.seccion) : null
    const rangosTexto: Rango[] = []
    const rangosSeccion: Rango[] = []
    let puntos = 0
    let coincide = true

    for (const palabra of palabras) {
      // Cada palabra debe aparecer en el fragmento o en el nombre de su sección
      const enTexto = buscarPalabra(texto, palabra, rangosTexto)
      const enSeccion = seccion ? buscarPalabra(seccion, palabra, rangosSeccion) : 0
      if (enTexto === 0 && enSeccion === 0) {
        coincide = false
        break
      }
      puntos += Math.max(enTexto, enSeccion)
    }
    if (!coincide) continue

    const hit: SearchHit = {
      entrada,
      puntos,
      partes: buildSnippet(entrada.texto, fusionar(rangosTexto)),
      seccionPartes:
        entrada.seccion && rangosSeccion.length > 0
          ? buildSnippet(entrada.seccion, fusionar(rangosSeccion))
          : null,
    }
    porArchivo.set(entrada.fileId, [...(porArchivo.get(entrada.fileId) ?? []), hit])
  }

  const grupos: SearchGroup[] = FILES.flatMap((archivo): SearchGroup[] => {
    const hits = porArchivo.get(archivo.id)
    // sort es estable: a igual puntuación se conserva el orden del índice
    return hits
      ? [{ fileId: archivo.id, hits: [...hits].sort((a, b) => b.puntos - a.puntos) }]
      : []
  })
  const total = grupos.reduce((suma, grupo) => suma + grupo.hits.length, 0)
  return {
    estado: total === 0 ? 'vacia' : 'resultados',
    grupos,
    total,
    archivos: grupos.length,
  }
}
