import { beforeEach, describe, expect, it } from 'vitest'
import { getUi } from '@/content'
import { useWorkspaceStore } from '@/store/workspace'
import { buildMenuItems, esElegible, MENUS, type MenuId } from './menus'

const ui = getUi()
const etiquetas = (id: MenuId, recientes: Parameters<typeof buildMenuItems>[3] = []) =>
  buildMenuItems(id, ui, false, recientes)
    .filter((item) => item.tipo === 'comando' || item.tipo === 'archivo')
    .map((item) => item.etiqueta)

beforeEach(() =>
  useWorkspaceStore.setState({ tabs: ['home', 'about'], activeId: 'about' }),
)

describe('menús', () => {
  it('hay ocho menús, con su título en español', () => {
    expect(MENUS.map((menu) => menu.id)).toEqual([
      'file',
      'edit',
      'view',
      'go',
      'run',
      'terminal',
      'help',
      'assistant',
    ])
    expect(Object.keys(ui.menuBar.titles)).toHaveLength(8)
  })

  it('Archivo ofrece abrir, cerrar, recientes y descargar el CV', () => {
    expect(etiquetas('file', ['about', 'home'])).toEqual([
      'Abrir archivo…',
      'Cerrar pestaña',
      'Cerrar todas las pestañas',
      'about.html',
      'home.tsx',
      'Descargar CV',
    ])
  })

  it('sin recientes lo indica con un elemento no elegible', () => {
    const items = buildMenuItems('file', ui, false, [])
    const vacio = items.find((item) => item.tipo === 'vacio')
    expect(vacio?.etiqueta).toBe('Sin archivos recientes')
    expect(items.some((item) => item.tipo === 'cabecera')).toBe(true)
    expect(vacio && esElegible(vacio)).toBe(false)
  })

  it('Ver reúne paleta, barra lateral, pantalla completa y zoom, con sus atajos', () => {
    const items = buildMenuItems('view', ui, false, [])
    const tecla = (id: string) => {
      const item = items.find((i) => i.tipo === 'comando' && i.id === id)
      return item?.tipo === 'comando' ? item.tecla : undefined
    }
    expect(tecla('openPalette')).toBe('Ctrl+P')
    expect(tecla('toggleSidebar')).toBe('Ctrl+B')
    expect(tecla('toggleFullscreen')).toBe('F11')
    expect(etiquetas('view')).toEqual(
      expect.arrayContaining(['Acercar', 'Alejar', 'Restablecer zoom', 'Vista simple']),
    )
  })

  it('en Mac los atajos usan Cmd', () => {
    const paleta = buildMenuItems('view', ui, true, []).find(
      (i) => i.tipo === 'comando' && i.id === 'openPalette',
    )
    expect(paleta?.tipo === 'comando' && paleta.tecla).toBe('⌘P')
  })

  it('Ejecutar, Terminal y Asistente muestran sus opciones como Próximamente', () => {
    for (const id of ['run', 'terminal', 'assistant'] as const) {
      const comandos = buildMenuItems(id, ui, false, []).filter(
        (i) => i.tipo === 'comando',
      )
      expect(comandos.length).toBeGreaterThan(0)
      for (const item of comandos) {
        expect(item.tipo === 'comando' && item.habilitado).toBe(false)
        expect(item.tipo === 'comando' && item.motivo).toBe('Próximamente')
      }
    }
  })

  it('Ayuda ofrece paleta, atajos, GitHub y Acerca de', () => {
    expect(etiquetas('help')).toEqual([
      'Paleta de comandos',
      'Atajos de teclado',
      'Ver en GitHub',
      'Acerca de',
    ])
  })

  it('las opciones de pestañas se deshabilitan cuando no hay pestañas', () => {
    useWorkspaceStore.setState({ tabs: [], activeId: null })
    const cerrar = buildMenuItems('file', ui, false, []).find(
      (i) => i.tipo === 'comando' && i.id === 'closeTab',
    )
    expect(cerrar && esElegible(cerrar)).toBe(false)
  })
})
