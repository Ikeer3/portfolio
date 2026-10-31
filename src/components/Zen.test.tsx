import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useToastStore } from '@/store/toast'
import { useViewStore } from '@/store/view'
import { useWorkspaceStore } from '@/store/workspace'

beforeEach(() => {
  useOverlayStore.getState().hide()
  useToastStore.getState().clear()
  useViewStore.getState().setZen(false)
  useWorkspaceStore.setState({
    tabs: ['home', 'about'],
    activeId: 'home',
    recent: ['about', 'home'],
    sidebarVisible: true,
    sidebarView: 'explorer',
  })
})

const amarillo = () =>
  screen.getByRole('button', { name: /^(Minimizar|Salir del modo zen)$/ })
const barras = () => ({
  menus: screen.queryByRole('menubar'),
  actividad: screen.queryByRole('navigation', { name: 'Barra de actividad' }),
  lateral: screen.queryByRole('complementary', { name: 'Barra lateral' }),
})

describe('modo zen', () => {
  it('el botón amarillo oculta las barras de menús, de actividad y lateral', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    expect(Object.values(barras()).every(Boolean)).toBe(true)
    await usuario.click(amarillo())
    expect(Object.values(barras()).every((barra) => barra === null)).toBe(true)
    expect(useViewStore.getState().zen).toBe(true)
  })

  it('se conservan la barra de título, las pestañas, el contenido y la barra de estado', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(amarillo())
    expect(
      screen.getByRole('button', { name: 'Buscar archivos y comandos' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(2)
    expect(screen.getByRole('tabpanel')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('el botón cambia de nombre y de estado, y al pulsarlo otra vez todo vuelve', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    expect(amarillo()).toHaveAttribute('aria-pressed', 'false')
    await usuario.click(amarillo())
    expect(amarillo()).toHaveAccessibleName('Salir del modo zen')
    expect(amarillo()).toHaveAttribute('aria-pressed', 'true')
    await usuario.click(amarillo())
    expect(Object.values(barras()).every(Boolean)).toBe(true)
    expect(amarillo()).toHaveAccessibleName('Minimizar')
  })

  it('Esc sale del modo zen', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(amarillo())
    await usuario.keyboard('{Escape}')
    expect(useViewStore.getState().zen).toBe(false)
    expect(screen.getByRole('menubar')).toBeInTheDocument()
  })

  it('Esc con un panel abierto cierra solo el panel y se queda en zen', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(amarillo())
    await usuario.keyboard('{Control>}p{/Control}')
    expect(screen.getByRole('dialog', { name: 'Paleta de comandos' })).toBeInTheDocument()
    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useViewStore.getState().zen).toBe(true)
    await usuario.keyboard('{Escape}')
    expect(useViewStore.getState().zen).toBe(false)
  })

  it('una barra lateral que estaba oculta sigue oculta al volver del modo zen', async () => {
    const usuario = userEvent.setup()
    useWorkspaceStore.setState({ sidebarVisible: false })
    render(<App />)
    await usuario.click(amarillo())
    await usuario.click(amarillo())
    expect(
      screen.queryByRole('complementary', { name: 'Barra lateral' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Barra de actividad' }),
    ).toBeInTheDocument()
  })

  it('avisa de cómo volver al activarlo, pero no al desactivarlo', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(amarillo())
    expect(screen.getByRole('status', { name: 'Avisos' })).toHaveTextContent(
      'Modo zen: respira. Pulsa Esc o el botón amarillo para volver',
    )
    useToastStore.getState().clear()
    await usuario.click(amarillo())
    expect(screen.getByRole('status', { name: 'Avisos' })).toBeEmptyDOMElement()
  })

  it('Ver → Modo zen lo activa, y el foco pasa al botón amarillo para poder volver', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(screen.getByRole('menuitem', { name: 'Ver' }))
    await usuario.click(screen.getByRole('menuitem', { name: 'Modo zen' }))
    expect(useViewStore.getState().zen).toBe(true)
    expect(amarillo()).toHaveFocus()
  })

  it('la paleta lo encuentra por «zen» y por «concentración»', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.keyboard('{Control>}p{/Control}')
    await usuario.keyboard('concentracion')
    const dialogo = screen.getByRole('dialog')
    expect(within(dialogo).getByRole('option', { name: /Modo zen/ })).toBeInTheDocument()
    await usuario.keyboard('{Enter}')
    expect(useViewStore.getState().zen).toBe(true)
  })

  it('los atajos globales siguen funcionando en modo zen', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(amarillo())
    await usuario.keyboard('{Control>}p{/Control}')
    expect(screen.getByRole('dialog', { name: 'Paleta de comandos' })).toBeInTheDocument()
  })

  it('si los ajustes estaban abiertos, se cierran al entrar en zen', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(screen.getByRole('button', { name: 'Ajustes' }))
    expect(screen.getByRole('dialog', { name: 'Ajustes' })).toBeInTheDocument()
    await usuario.click(amarillo())
    expect(screen.queryByRole('dialog', { name: 'Ajustes' })).not.toBeInTheDocument()
    expect(useOverlayStore.getState().open).toBeNull()
    await usuario.keyboard('{Escape}')
    expect(useViewStore.getState().zen).toBe(false)
  })
})
