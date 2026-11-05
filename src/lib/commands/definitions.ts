import { getContent, getUi } from '@/content'
import { CV_FILE } from '@/content/files'
import { GITHUB_REPO } from '@/config'
import { useOverlayStore } from '@/store/overlays'
import { useSearchStore } from '@/store/search'
import { useThemeStore } from '@/store/theme'
import { useToastStore } from '@/store/toast'
import { useViewStore, ZOOM_MAX, ZOOM_MIN } from '@/store/view'
import { useWorkspaceStore } from '@/store/workspace'
import { getTheme } from '@/themes'
import type { ShortcutId } from '../shortcuts/definitions'

// Todas las acciones del portfolio. Menús, paleta de comandos y ajustes leen de aquí,
// así que cualquier acción con atajo también se puede lanzar sin teclado.
export type CommandId =
  | 'openPalette'
  | 'openFile'
  | 'goToFile'
  | 'closeTab'
  | 'closeAllTabs'
  | 'nextTab'
  | 'prevTab'
  | 'downloadCv'
  | 'searchPortfolio'
  | 'copyEmail'
  | 'toggleSidebar'
  | 'toggleFullscreen'
  | 'toggleZen'
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomReset'
  | 'changeTheme'
  | 'openSettings'
  | 'openSourceControl'
  | 'showShortcuts'
  | 'openGithub'
  | 'about'
  // Dependen de fases posteriores: ya están registrados y se activan al implementarlas
  | 'toggleTerminal'
  | 'newTerminal'
  | 'clearTerminal'
  | 'openAssistant'
  | 'simpleView'
  | 'playSnake'

export interface CommandDef {
  id: CommandId
  atajo?: ShortcutId // atajo de teclado asociado
  referencia?: string // tecla que solo se muestra como referencia (F11 no se puede interceptar)
  disponible: boolean // false = aún no implementado («Próximamente»)
  rapida?: boolean // aparece en las acciones rápidas de ajustes
  habilitado?: () => boolean // false = ahora mismo no tiene sentido (por ejemplo, sin pestañas)
  run: () => void | Promise<void>
}

const workspace = () => useWorkspaceStore.getState()
const avisar = (mensaje: string) => useToastStore.getState().show(mensaje)
const hayPestanas = () => workspace().tabs.length > 0

function descargarCv(): void {
  const enlace = document.createElement('a')
  enlace.href = CV_FILE.url
  enlace.download = CV_FILE.nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
}

async function copiarCorreo(): Promise<void> {
  const ui = getUi().toasts
  const correo = getContent().links.find((enlace) => enlace.id === 'email')?.valor ?? ''
  try {
    await navigator.clipboard.writeText(correo)
    avisar(ui.emailCopied)
  } catch {
    avisar(ui.emailCopyFailed(correo))
  }
}

async function alternarPantallaCompleta(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled)
      await document.documentElement.requestFullscreen()
    else avisar(getUi().toasts.fullscreenUnavailable)
  } catch {
    avisar(getUi().toasts.fullscreenUnavailable)
  }
}

const cambiarZoom = (accion: 'zoomIn' | 'zoomOut' | 'resetZoom') => () => {
  useViewStore.getState()[accion]()
  avisar(getUi().toasts.zoom(useViewStore.getState().zoom))
}

const abrirPaleta = () => useOverlayStore.getState().show('palette')
const pronto = () => {}

export const COMMANDS: Record<CommandId, CommandDef> = {
  openPalette: {
    id: 'openPalette',
    atajo: 'palette',
    disponible: true,
    rapida: true,
    run: abrirPaleta,
  },
  openFile: { id: 'openFile', atajo: 'palette', disponible: true, run: abrirPaleta },
  goToFile: { id: 'goToFile', disponible: true, run: abrirPaleta },
  closeTab: {
    id: 'closeTab',
    disponible: true,
    habilitado: hayPestanas,
    run: () => {
      const { activeId, closeTab } = workspace()
      if (activeId) closeTab(activeId)
    },
  },
  closeAllTabs: {
    id: 'closeAllTabs',
    disponible: true,
    habilitado: hayPestanas,
    run: () => workspace().closeAllTabs(),
  },
  nextTab: {
    id: 'nextTab',
    disponible: true,
    habilitado: () => workspace().tabs.length > 1,
    run: () => workspace().nextTab(),
  },
  prevTab: {
    id: 'prevTab',
    disponible: true,
    habilitado: () => workspace().tabs.length > 1,
    run: () => workspace().prevTab(),
  },
  downloadCv: { id: 'downloadCv', disponible: true, rapida: true, run: descargarCv },
  searchPortfolio: {
    id: 'searchPortfolio',
    disponible: true,
    run: () => {
      workspace().revealSidebarView('search')
      useSearchStore.getState().pedirFoco()
    },
  },
  copyEmail: { id: 'copyEmail', disponible: true, rapida: true, run: copiarCorreo },
  toggleSidebar: {
    id: 'toggleSidebar',
    atajo: 'sidebar',
    disponible: true,
    rapida: true,
    run: () => workspace().toggleSidebar(),
  },
  toggleFullscreen: {
    id: 'toggleFullscreen',
    referencia: 'F11',
    disponible: true,
    rapida: true,
    run: alternarPantallaCompleta,
  },
  // «habilitado» limita cada uno a su rango: fuera de él el atajo no se intercepta
  toggleZen: {
    id: 'toggleZen',
    disponible: true,
    run: () => {
      useViewStore.getState().toggleZen()
      if (useViewStore.getState().zen) avisar(getUi().toasts.zenOn)
    },
  },
  zoomIn: {
    id: 'zoomIn',
    atajo: 'zoomIn',
    disponible: true,
    habilitado: () => useViewStore.getState().zoom < ZOOM_MAX,
    run: cambiarZoom('zoomIn'),
  },
  zoomOut: {
    id: 'zoomOut',
    atajo: 'zoomOut',
    disponible: true,
    habilitado: () => useViewStore.getState().zoom > ZOOM_MIN,
    run: cambiarZoom('zoomOut'),
  },
  zoomReset: {
    id: 'zoomReset',
    atajo: 'zoomReset',
    disponible: true,
    habilitado: () => useViewStore.getState().zoom !== 100,
    run: cambiarZoom('resetZoom'),
  },
  changeTheme: {
    id: 'changeTheme',
    disponible: true,
    run: () => {
      useThemeStore.getState().cycleTheme()
      avisar(
        getUi().toasts.themeChanged(getTheme(useThemeStore.getState().themeId).nombre),
      )
    },
  },
  openSettings: {
    id: 'openSettings',
    disponible: true,
    run: () => useOverlayStore.getState().show('settings'),
  },
  openSourceControl: {
    id: 'openSourceControl',
    disponible: true,
    run: () => {
      // El panel cuelga de la barra de actividad: en modo zen está oculta, así que se sale primero
      useViewStore.getState().setZen(false)
      useOverlayStore.getState().show('sourceControl')
    },
  },
  showShortcuts: {
    id: 'showShortcuts',
    disponible: true,
    run: () => useOverlayStore.getState().show('shortcuts'),
  },
  openGithub: {
    id: 'openGithub',
    disponible: true,
    run: () =>
      void window.open(
        `https://github.com/${GITHUB_REPO}`,
        '_blank',
        'noopener,noreferrer',
      ),
  },
  about: {
    id: 'about',
    disponible: true,
    run: () => useOverlayStore.getState().show('about'),
  },

  toggleTerminal: {
    id: 'toggleTerminal',
    atajo: 'terminal',
    disponible: false,
    run: pronto,
  },
  newTerminal: { id: 'newTerminal', disponible: false, run: pronto },
  clearTerminal: { id: 'clearTerminal', disponible: false, run: pronto },
  openAssistant: {
    id: 'openAssistant',
    atajo: 'assistant',
    disponible: false,
    run: pronto,
  },
  simpleView: { id: 'simpleView', disponible: false, run: pronto },
  playSnake: { id: 'playSnake', disponible: false, run: pronto },
}

export const COMMAND_IDS = Object.keys(COMMANDS) as CommandId[]

// Ejecuta un comando solo si está implementado y tiene sentido en este momento
export async function runCommand(id: CommandId): Promise<boolean> {
  const comando = COMMANDS[id]
  if (!comando.disponible || comando.habilitado?.() === false) return false
  await comando.run()
  return true
}
