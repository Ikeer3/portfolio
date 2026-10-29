import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useOverlayStore } from './overlays'
import { useToastStore } from './toast'
import { useViewStore, ZOOM_MAX, ZOOM_MIN } from './view'
import { MAX_RECIENTES, useWorkspaceStore } from './workspace'

describe('overlays', () => {
  beforeEach(() => useOverlayStore.getState().hide())

  it('solo hay un panel abierto a la vez', () => {
    const { show } = useOverlayStore.getState()
    show('palette')
    show('about')
    expect(useOverlayStore.getState().open).toBe('about')
  })

  it('toggle abre y cierra el mismo panel', () => {
    const { toggle } = useOverlayStore.getState()
    toggle('settings')
    expect(useOverlayStore.getState().open).toBe('settings')
    toggle('settings')
    expect(useOverlayStore.getState().open).toBeNull()
  })
})

describe('avisos', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    useToastStore.getState().clear()
  })

  it('muestra un aviso y lo retira solo', () => {
    useToastStore.getState().show('Correo copiado')
    expect(useToastStore.getState().message).toBe('Correo copiado')
    vi.advanceTimersByTime(3000)
    expect(useToastStore.getState().message).toBeNull()
  })

  it('un aviso nuevo reinicia el plazo del anterior', () => {
    const { show } = useToastStore.getState()
    show('Primero')
    vi.advanceTimersByTime(2000)
    show('Segundo')
    vi.advanceTimersByTime(2000)
    expect(useToastStore.getState().message).toBe('Segundo')
  })
})

describe('zoom', () => {
  afterEach(() => useViewStore.getState().resetZoom())

  it('sube y baja de 10 en 10 y escala la letra base de la página', () => {
    const { zoomIn, zoomOut } = useViewStore.getState()
    zoomIn()
    expect(useViewStore.getState().zoom).toBe(110)
    expect(document.documentElement.style.fontSize).toBe('110%')
    zoomOut()
    zoomOut()
    expect(useViewStore.getState().zoom).toBe(90)
  })

  it('no sale de los límites', () => {
    for (let i = 0; i < 20; i++) useViewStore.getState().zoomIn()
    expect(useViewStore.getState().zoom).toBe(ZOOM_MAX)
    for (let i = 0; i < 30; i++) useViewStore.getState().zoomOut()
    expect(useViewStore.getState().zoom).toBe(ZOOM_MIN)
  })

  it('restablecer vuelve al 100 % y limpia el estilo', () => {
    useViewStore.getState().zoomIn()
    useViewStore.getState().resetZoom()
    expect(useViewStore.getState().zoom).toBe(100)
    expect(document.documentElement.style.fontSize).toBe('')
  })
})

describe('archivos abiertos recientemente', () => {
  beforeEach(() =>
    useWorkspaceStore.setState({ tabs: ['home'], activeId: 'home', recent: ['home'] }),
  )

  it('el último abierto va primero y no se repite', () => {
    const { openFile } = useWorkspaceStore.getState()
    openFile('about')
    openFile('projects')
    openFile('about')
    expect(useWorkspaceStore.getState().recent).toEqual(['about', 'projects', 'home'])
  })

  it('guarda como máximo cinco', () => {
    const { openFile } = useWorkspaceStore.getState()
    for (const id of [
      'about',
      'projects',
      'skills',
      'experience',
      'contact',
      'readme',
    ] as const) {
      openFile(id)
    }
    expect(useWorkspaceStore.getState().recent).toHaveLength(MAX_RECIENTES)
    expect(useWorkspaceStore.getState().recent[0]).toBe('readme')
  })

  it('las vistas previas y los certificados no cuentan como archivos', () => {
    const { openPreview, openCertificate } = useWorkspaceStore.getState()
    openPreview('moodboard')
    openCertificate('wordpress-credits')
    expect(useWorkspaceStore.getState().recent).toEqual(['home'])
  })
})
