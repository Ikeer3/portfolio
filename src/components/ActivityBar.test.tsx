import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useWorkspaceStore } from '@/store/workspace'

beforeEach(() => {
  window.sessionStorage.clear()
  // Ninguna prueba llega a la red real
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{}', { status: 500 })),
  )
  useOverlayStore.getState().hide()
  useWorkspaceStore.setState({
    tabs: ['home'],
    activeId: 'home',
    recent: ['home'],
    sidebarVisible: true,
    sidebarView: 'explorer',
  })
})
afterEach(() => vi.unstubAllGlobals())

const icono = (nombre: string) => screen.getByRole('button', { name: nombre })
const marcado = (nombre: string) => {
  const b = icono(nombre)
  return (
    b.getAttribute('aria-pressed') === 'true' ||
    b.getAttribute('aria-expanded') === 'true'
  )
}
const iconosMarcados = () =>
  ['Explorador', 'Búsqueda', 'Control de código fuente', 'Ajustes'].filter(marcado)

describe('línea de acento de la barra de actividad', () => {
  it('al principio marca el Explorador', () => {
    render(<App />)
    expect(iconosMarcados()).toEqual(['Explorador'])
  })

  it('al abrir Source control la línea pasa a ese icono y el Explorador la pierde', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(icono('Control de código fuente'))
    expect(iconosMarcados()).toEqual(['Control de código fuente'])
    expect(icono('Explorador')).toHaveAttribute('aria-pressed', 'false')
  })

  it('al cerrar el panel, la línea vuelve al Explorador', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(icono('Control de código fuente'))
    await usuario.keyboard('{Escape}')
    expect(iconosMarcados()).toEqual(['Explorador'])
  })

  it('con la Búsqueda activa, la línea va a Source control y después vuelve a la Búsqueda', async () => {
    const usuario = userEvent.setup()
    useWorkspaceStore.setState({ sidebarView: 'search' })
    render(<App />)
    expect(iconosMarcados()).toEqual(['Búsqueda'])
    await usuario.click(icono('Control de código fuente'))
    expect(iconosMarcados()).toEqual(['Control de código fuente'])
    await usuario.click(icono('Control de código fuente'))
    expect(iconosMarcados()).toEqual(['Búsqueda'])
  })

  it('con la barra lateral oculta, al abrir el panel solo queda marcado su icono', async () => {
    const usuario = userEvent.setup()
    useWorkspaceStore.setState({ sidebarVisible: false })
    render(<App />)
    expect(iconosMarcados()).toEqual([])
    await usuario.click(icono('Control de código fuente'))
    expect(iconosMarcados()).toEqual(['Control de código fuente'])
  })

  it('los Ajustes se comportan igual: la línea pasa al engranaje mientras están abiertos', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(icono('Ajustes'))
    expect(iconosMarcados()).toEqual(['Ajustes'])
    await usuario.keyboard('{Escape}')
    expect(iconosMarcados()).toEqual(['Explorador'])
  })

  it('pasar de un panel flotante a otro mueve la línea de uno a otro', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(icono('Control de código fuente'))
    await usuario.click(icono('Ajustes'))
    expect(iconosMarcados()).toEqual(['Ajustes'])
  })

  it('la línea se dibuja con el mismo estilo en todos los iconos', () => {
    render(<App />)
    expect(icono('Explorador').className).toContain(
      'aria-pressed:shadow-[inset_2px_0_0_var(--accent)]',
    )
    for (const nombre of ['Control de código fuente', 'Ajustes']) {
      expect(icono(nombre).className, nombre).toContain(
        'aria-expanded:shadow-[inset_2px_0_0_var(--accent)]',
      )
    }
  })
})
