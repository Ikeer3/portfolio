import type { UiStrings } from '@/content'
import type { FileId } from '@/content/files'
import { getFile } from '@/content/files'
import type { CommandId } from './commands/definitions'
import { commandView } from './commands/view'

export type MenuId =
  'file' | 'edit' | 'view' | 'go' | 'run' | 'terminal' | 'help' | 'assistant'

type Entrada = CommandId | 'separador' | 'recientes'

// Contenido de cada menú. Todo son comandos del registro: lo que se hace desde un menú
// es exactamente lo que se puede hacer desde la paleta o con su atajo.
export const MENUS: ReadonlyArray<{ id: MenuId; entradas: readonly Entrada[] }> = [
  {
    id: 'file',
    entradas: [
      'openFile',
      'closeTab',
      'closeAllTabs',
      'separador',
      'recientes',
      'separador',
      'downloadCv',
    ],
  },
  { id: 'edit', entradas: ['searchPortfolio', 'copyEmail'] },
  {
    id: 'view',
    entradas: [
      'openPalette',
      'toggleSidebar',
      'toggleTerminal',
      'openAssistant',
      'simpleView',
      'separador',
      'toggleFullscreen',
      'toggleZen',
      'zoomIn',
      'zoomOut',
      'zoomReset',
      'separador',
      'changeTheme',
      'openSettings',
      'openSourceControl',
    ],
  },
  { id: 'go', entradas: ['goToFile', 'separador', 'nextTab', 'prevTab'] },
  { id: 'run', entradas: ['playSnake'] },
  { id: 'terminal', entradas: ['newTerminal', 'toggleTerminal', 'clearTerminal'] },
  {
    id: 'help',
    entradas: ['openPalette', 'showShortcuts', 'separador', 'openGithub', 'about'],
  },
  { id: 'assistant', entradas: ['openAssistant'] },
]

export type MenuItem =
  | { tipo: 'separador'; clave: string }
  | { tipo: 'cabecera'; clave: string; etiqueta: string }
  | { tipo: 'vacio'; clave: string; etiqueta: string }
  | { tipo: 'archivo'; clave: string; id: FileId; etiqueta: string }
  | {
      tipo: 'comando'
      clave: string
      id: CommandId
      etiqueta: string
      tecla: string | null
      habilitado: boolean
      motivo: string | null
    }

// Elementos de un menú, ya con etiquetas, atajos y estado (disponible o «Próximamente»)
export function buildMenuItems(
  id: MenuId,
  ui: UiStrings,
  mac: boolean,
  recientes: readonly FileId[],
): MenuItem[] {
  const menu = MENUS.find((candidato) => candidato.id === id)
  if (!menu) return []
  return menu.entradas.flatMap((entrada, posicion): MenuItem[] => {
    const clave = `${id}-${posicion}`
    if (entrada === 'separador') return [{ tipo: 'separador', clave }]
    if (entrada === 'recientes') {
      return [
        { tipo: 'cabecera', clave: `${clave}-cabecera`, etiqueta: ui.menuBar.recent },
        ...(recientes.length === 0
          ? [
              {
                tipo: 'vacio' as const,
                clave: `${clave}-vacio`,
                etiqueta: ui.menuBar.noRecent,
              },
            ]
          : recientes.map((archivo) => ({
              tipo: 'archivo' as const,
              clave: `${clave}-${archivo}`,
              id: archivo,
              etiqueta: getFile(archivo).nombre,
            }))),
      ]
    }
    const vista = commandView(entrada, ui, mac)
    const habilitado = vista.disponible && vista.habilitado
    return [
      {
        tipo: 'comando',
        clave,
        id: entrada,
        etiqueta: vista.etiqueta,
        tecla: vista.tecla,
        habilitado,
        motivo: !vista.disponible ? ui.soon : null,
      },
    ]
  })
}

// ¿Se puede elegir este elemento?
export const esElegible = (item: MenuItem): boolean =>
  item.tipo === 'archivo' || (item.tipo === 'comando' && item.habilitado)
