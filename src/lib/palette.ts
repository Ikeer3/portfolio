import type { UiStrings } from '@/content'
import { FILES, type FileId } from '@/content/files'
import { COMMAND_IDS, type CommandId } from './commands/definitions'
import { commandView } from './commands/view'
import { normalize } from './text'

export type PaletteItem =
  | {
      clave: string
      tipo: 'comando'
      id: CommandId
      etiqueta: string
      tecla: string | null
      habilitado: boolean
      motivo: string | null
    }
  | {
      clave: string
      tipo: 'archivo'
      id: FileId
      etiqueta: string
      detalle: string
      habilitado: true
    }

export interface PaletteSection {
  id: 'comandos' | 'archivos'
  titulo: string
  items: PaletteItem[]
}

// Los de arriba son los que pide el prompt; el resto sigue en el orden del registro.
// Los comandos que abren la propia paleta no se listan dentro de ella.
const DESTACADOS: readonly CommandId[] = [
  'openAssistant',
  'changeTheme',
  'downloadCv',
  'simpleView',
  'playSnake',
]
const OMITIDOS: readonly CommandId[] = ['openPalette', 'openFile', 'goToFile']

const ORDEN_COMANDOS: readonly CommandId[] = [
  ...DESTACADOS,
  ...COMMAND_IDS.filter((id) => !DESTACADOS.includes(id) && !OMITIDOS.includes(id)),
]

// Puntuación: 0 = no coincide; más alto = mejor. Todas las palabras de la búsqueda deben aparecer.
export function scoreMatch(consulta: string, ...textos: string[]): number {
  const palabras = normalize(consulta).split(/\s+/).filter(Boolean)
  if (palabras.length === 0) return 1
  const bases = textos.map(normalize)
  let total = 0
  for (const palabra of palabras) {
    let mejor = 0
    for (const base of bases) {
      const posicion = base.indexOf(palabra)
      if (posicion === -1) continue
      mejor = Math.max(mejor, posicion === 0 ? 3 : base.includes(` ${palabra}`) ? 2 : 1)
    }
    if (mejor === 0) return 0
    total += mejor
  }
  return total
}

export function buildPaletteSections(
  consulta: string,
  ui: UiStrings,
  mac: boolean,
): PaletteSection[] {
  const comandos = ORDEN_COMANDOS.map((id, indice) => ({
    vista: commandView(id, ui, mac),
    indice,
  }))
    .map(({ vista, indice }) => ({
      vista,
      indice,
      puntos: scoreMatch(consulta, vista.etiqueta, ui.commandKeywords[vista.id] ?? ''),
    }))
    .filter(({ puntos }) => puntos > 0)
    // Mejor coincidencia primero; los no disponibles al final; después, el orden del registro
    .sort((a, b) => {
      const usableA = a.vista.disponible && a.vista.habilitado ? 1 : 0
      const usableB = b.vista.disponible && b.vista.habilitado ? 1 : 0
      return usableB - usableA || b.puntos - a.puntos || a.indice - b.indice
    })
    .map(({ vista }): PaletteItem => ({
      clave: `comando:${vista.id}`,
      tipo: 'comando',
      id: vista.id,
      etiqueta: vista.etiqueta,
      tecla: vista.tecla,
      habilitado: vista.disponible && vista.habilitado,
      motivo: !vista.disponible
        ? ui.palette.soon
        : !vista.habilitado
          ? ui.palette.unavailable
          : null,
    }))

  const archivos = FILES.map((archivo, indice) => ({
    archivo,
    indice,
    puntos: scoreMatch(consulta, archivo.nombre, ui.pageTitles[archivo.id]),
  }))
    .filter(({ puntos }) => puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || a.indice - b.indice)
    .map(({ archivo }): PaletteItem => ({
      clave: `archivo:${archivo.id}`,
      tipo: 'archivo',
      id: archivo.id,
      etiqueta: archivo.nombre,
      detalle: archivo.carpeta ?? ui.pageTitles[archivo.id],
      habilitado: true,
    }))

  return [
    { id: 'comandos' as const, titulo: ui.palette.commandsSection, items: comandos },
    { id: 'archivos' as const, titulo: ui.palette.filesSection, items: archivos },
  ].filter((seccion) => seccion.items.length > 0)
}
