import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getUi } from '@/content'
import { useOverlayStore } from '@/store/overlays'
import { useThemeStore } from '@/store/theme'
import { useToastStore } from '@/store/toast'
import { useViewStore } from '@/store/view'
import { useWorkspaceStore } from '@/store/workspace'
import { COMMAND_IDS, COMMANDS, runCommand } from './definitions'
import { commandView } from './view'

const ui = getUi()

beforeEach(() => {
  useWorkspaceStore.setState({
    tabs: ['home', 'about'],
    activeId: 'about',
    recent: ['about', 'home'],
    sidebarVisible: true,
    sidebarView: 'explorer',
  })
  useOverlayStore.getState().hide()
  useToastStore.getState().clear()
  useThemeStore.getState().setTheme('iker-dark')
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useViewStore.getState().resetZoom()
})

describe('registro de comandos', () => {
  it('todos los comandos tienen su texto en español', () => {
    for (const id of COMMAND_IDS) expect(ui.commands[id], id).toBeTruthy()
  })

  it('los de fases posteriores están registrados pero marcados como no disponibles', () => {
    const pendientes = COMMAND_IDS.filter((id) => !COMMANDS[id].disponible).sort()
    expect(pendientes).toEqual(
      [
        'clearTerminal',
        'newTerminal',
        'openAssistant',
        'playSnake',
        'simpleView',
        'toggleTerminal',
      ].sort(),
    )
  })

  it('un comando no disponible no hace nada', async () => {
    expect(await runCommand('playSnake')).toBe(false)
  })

  it('toda acción con atajo se puede lanzar también como comando', () => {
    for (const id of [
      'openPalette',
      'toggleSidebar',
      'toggleTerminal',
      'openAssistant',
    ] as const) {
      expect(COMMANDS[id].atajo, id).toBeDefined()
    }
  })
})

describe('comandos de pestañas y archivos', () => {
  it('cerrar pestaña cierra la activa; cerrar todas las cierra todas', async () => {
    await runCommand('closeTab')
    expect(useWorkspaceStore.getState().tabs).toEqual(['home'])
    await runCommand('closeAllTabs')
    expect(useWorkspaceStore.getState().tabs).toEqual([])
  })

  it('sin pestañas, cerrar y navegar no tienen efecto', async () => {
    useWorkspaceStore.setState({ tabs: [], activeId: null })
    expect(await runCommand('closeTab')).toBe(false)
    expect(await runCommand('nextTab')).toBe(false)
  })

  it('pestaña siguiente y anterior recorren las pestañas', async () => {
    await runCommand('nextTab')
    expect(useWorkspaceStore.getState().activeId).toBe('home')
    await runCommand('prevTab')
    expect(useWorkspaceStore.getState().activeId).toBe('about')
  })

  it('abrir archivo, ir a archivo y paleta abren la paleta', async () => {
    for (const id of ['openFile', 'goToFile', 'openPalette'] as const) {
      useOverlayStore.getState().hide()
      await runCommand(id)
      expect(useOverlayStore.getState().open).toBe('palette')
    }
  })

  it('buscar en el portfolio muestra la búsqueda aunque la barra estuviera oculta', async () => {
    useWorkspaceStore.setState({ sidebarVisible: false })
    await runCommand('searchPortfolio')
    expect(useWorkspaceStore.getState().sidebarVisible).toBe(true)
    expect(useWorkspaceStore.getState().sidebarView).toBe('search')
  })

  it('alterna la barra lateral', async () => {
    await runCommand('toggleSidebar')
    expect(useWorkspaceStore.getState().sidebarVisible).toBe(false)
  })
})

describe('comandos con efectos del navegador', () => {
  it('descargar CV dispara una descarga del PDF', async () => {
    const clic = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    await runCommand('downloadCv')
    expect(clic).toHaveBeenCalledOnce()
    expect(document.querySelector('a[download]')).toBeNull()
  })

  it('copiar correo lo escribe en el portapapeles y avisa', async () => {
    const escribir = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: escribir } })
    await runCommand('copyEmail')
    expect(escribir).toHaveBeenCalledWith('ikersantosinsua@gmail.com')
    expect(useToastStore.getState().message).toBe('Correo copiado al portapapeles')
  })

  it('si el portapapeles falla, el aviso incluye el correo para copiarlo a mano', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denegado')) },
    })
    await runCommand('copyEmail')
    expect(useToastStore.getState().message).toContain('ikersantosinsua@gmail.com')
  })

  it('pantalla completa usa la Fullscreen API cuando está disponible', async () => {
    const pedir = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(document, 'fullscreenEnabled', {
      value: true,
      configurable: true,
    })
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      configurable: true,
    })
    document.documentElement.requestFullscreen = pedir
    await runCommand('toggleFullscreen')
    expect(pedir).toHaveBeenCalledOnce()
  })

  it('si el navegador no permite la pantalla completa, lo explica en un aviso', async () => {
    Object.defineProperty(document, 'fullscreenEnabled', {
      value: false,
      configurable: true,
    })
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      configurable: true,
    })
    await runCommand('toggleFullscreen')
    expect(useToastStore.getState().message).toMatch(/no permite la pantalla completa/)
  })

  it('el zoom cambia y avisa del porcentaje', async () => {
    await runCommand('zoomIn')
    expect(useViewStore.getState().zoom).toBe(110)
    expect(useToastStore.getState().message).toBe('Zoom: 110 %')
    await runCommand('zoomReset')
    expect(useViewStore.getState().zoom).toBe(100)
  })

  it('ver en GitHub abre el repositorio en pestaña nueva sin pasar el referrer', async () => {
    const abrir = vi.spyOn(window, 'open').mockImplementation(() => null)
    await runCommand('openGithub')
    expect(abrir).toHaveBeenCalledWith(
      'https://github.com/Ikeer3/portfolio',
      '_blank',
      'noopener,noreferrer',
    )
  })

  it('cambiar tema pasa al siguiente y lo anuncia', async () => {
    await runCommand('changeTheme')
    expect(useThemeStore.getState().themeId).toBe('iker-light')
    expect(useToastStore.getState().message).toBe('Tema: Iker Light')
  })
})

describe('paneles', () => {
  it('ajustes, atajos y acerca de abren su panel', async () => {
    for (const [id, panel] of [
      ['openSettings', 'settings'],
      ['showShortcuts', 'shortcuts'],
      ['about', 'about'],
    ] as const) {
      await runCommand(id)
      expect(useOverlayStore.getState().open).toBe(panel)
    }
  })
})

describe('commandView', () => {
  it('muestra el atajo según la plataforma y F11 solo como referencia', () => {
    expect(commandView('openPalette', ui, false).tecla).toBe('Ctrl+P')
    expect(commandView('openPalette', ui, true).tecla).toBe('⌘P')
    expect(commandView('toggleFullscreen', ui, false).tecla).toBe('F11')
    expect(commandView('copyEmail', ui, false).tecla).toBeNull()
  })

  it('refleja si el comando está disponible y habilitado', () => {
    expect(commandView('playSnake', ui, false).disponible).toBe(false)
    useWorkspaceStore.setState({ tabs: [], activeId: null })
    expect(commandView('closeTab', ui, false).habilitado).toBe(false)
  })
})
