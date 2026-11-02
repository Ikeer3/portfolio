import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { useSearchStore } from '@/store/search'
import { useWorkspaceStore } from '@/store/workspace'

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  Element.prototype.scrollIntoView = vi.fn()
  useSearchStore.setState({ consulta: '', objetivo: null, focoNonce: 0 })
  useWorkspaceStore.setState({
    tabs: ['home'],
    activeId: 'home',
    recent: ['home'],
    sidebarVisible: true,
    sidebarView: 'search',
  })
})
afterEach(() => vi.useRealTimers())

const usuario = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const campo = () => screen.getByRole('searchbox', { name: 'Buscar en el portfolio' })
const esperar = (ms = 250) => act(() => void vi.advanceTimersByTime(ms))
const estado = () =>
  within(screen.getByRole('complementary', { name: 'Barra lateral' })).getByRole('status')

describe('panel de búsqueda', () => {
  it('se abre con el campo enfocado', () => {
    render(<App />)
    expect(campo()).toHaveFocus()
  })

  it('espera a que se deje de escribir antes de buscar', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'hundir')
    expect(
      screen.queryByRole('list', { name: 'Resultados de la búsqueda' }),
    ).not.toBeInTheDocument()
    esperar()
    expect(
      screen.getByRole('list', { name: 'Resultados de la búsqueda' }),
    ).toBeInTheDocument()
  })

  it('agrupa por archivo, resume el total y resalta lo encontrado', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'hundir')
    esperar()
    expect(estado()).toHaveTextContent('1 resultado en 1 archivo')
    const resultados = screen.getByRole('list', { name: 'Resultados de la búsqueda' })
    expect(
      within(resultados).getByRole('heading', { name: /projects\.js/ }),
    ).toBeInTheDocument()
    const marcas = resultados.querySelectorAll('mark')
    expect([...marcas].map((m) => m.textContent)).toEqual(['Hundir', 'hundir', 'hundir'])
  })

  it('no distingue mayúsculas ni tildes', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'FORMACION')
    esperar()
    const resultados = screen.getByRole('list', { name: 'Resultados de la búsqueda' })
    expect(
      within(resultados).getByRole('heading', { name: /about\.html/ }),
    ).toBeInTheDocument()
    expect(resultados.querySelector('mark')?.textContent).toBe('Formación')
  })

  it('con las palabras de varios archivos, los ordena como el explorador', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'wordpress')
    esperar()
    const archivos = screen
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent?.replace(/\d+$/, ''))
    expect(archivos.length).toBeGreaterThanOrEqual(4)
    expect(archivos.indexOf('home.tsx')).toBeLessThan(archivos.indexOf('projects.js'))
    expect(archivos.indexOf('projects.js')).toBeLessThan(
      archivos.indexOf('experience.ts'),
    )
  })

  it('avisa si la búsqueda es demasiado corta o no hay resultados', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'j')
    esperar()
    expect(estado()).toHaveTextContent('Escribe al menos 2 letras para buscar')
    await u.clear(campo())
    await u.type(campo(), 'zzzzqq')
    esperar()
    expect(estado()).toHaveTextContent('Sin resultados para «zzzzqq»')
  })

  it('elegir un resultado abre la pestaña y lleva hasta la coincidencia', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'hundir')
    esperar()
    await u.click(screen.getByRole('button', { name: /Hundir la flota/ }))
    expect(
      screen.getByRole('tab', { name: /projects\.js/, selected: true }),
    ).toBeInTheDocument()
    const tarjeta = document.getElementById('proyecto-hundir-flota')
    expect(tarjeta).toHaveAttribute('data-resultado')
    expect(tarjeta).toHaveFocus()
  })

  it('Esc limpia la búsqueda y deja el foco en el campo', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'java')
    esperar()
    await u.keyboard('{Escape}')
    expect(campo()).toHaveValue('')
    expect(campo()).toHaveFocus()
    esperar()
    expect(
      screen.queryByRole('list', { name: 'Resultados de la búsqueda' }),
    ).not.toBeInTheDocument()
  })

  it('el botón de borrar vacía el campo', async () => {
    const u = usuario()
    render(<App />)
    expect(
      screen.queryByRole('button', { name: 'Borrar búsqueda' }),
    ).not.toBeInTheDocument()
    await u.type(campo(), 'java')
    await u.click(screen.getByRole('button', { name: 'Borrar búsqueda' }))
    expect(campo()).toHaveValue('')
    expect(campo()).toHaveFocus()
  })

  it('con teclado: flecha abajo entra en los resultados, arriba vuelve al campo y Enter elige', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'catering')
    esperar()
    await u.keyboard('{ArrowDown}')
    const primero = screen.getAllByRole('button').find((b) => b.hasAttribute('data-hit'))
    expect(primero).toHaveFocus()
    await u.keyboard('{ArrowUp}')
    expect(campo()).toHaveFocus()
    await u.keyboard('{ArrowDown}{Enter}')
    expect(
      screen.getByRole('tab', { name: /experience\.ts/, selected: true }),
    ).toBeInTheDocument()
  })

  it('muestra cinco resultados por archivo y permite ver el resto', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'soltura')
    esperar()
    const resultados = screen.getByRole('list', { name: 'Resultados de la búsqueda' })
    const antes = resultados.querySelectorAll('[data-hit]').length
    expect(antes).toBe(5)
    const mas = within(resultados).getByRole('button', { name: /Mostrar \d+ más/ })
    expect(mas).toHaveAttribute('aria-expanded', 'false')
    await u.click(mas)
    expect(resultados.querySelectorAll('[data-hit]').length).toBeGreaterThan(20)
    expect(
      within(resultados).getByRole('button', { name: 'Mostrar menos' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('la búsqueda se conserva al cambiar de vista y volver', async () => {
    const u = usuario()
    render(<App />)
    await u.type(campo(), 'hundir')
    esperar()
    await u.click(screen.getByRole('button', { name: 'Explorador' }))
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Búsqueda' }))
    expect(campo()).toHaveValue('hundir')
    expect(
      screen.getByRole('list', { name: 'Resultados de la búsqueda' }),
    ).toBeInTheDocument()
  })

  it('Editar → Buscar en el portfolio abre la búsqueda y enfoca el campo', async () => {
    const u = usuario()
    useWorkspaceStore.setState({ sidebarView: 'explorer' })
    render(<App />)
    await u.click(screen.getByRole('menuitem', { name: 'Editar' }))
    await u.click(screen.getByRole('menuitem', { name: 'Buscar en el portfolio' }))
    expect(campo()).toHaveFocus()
  })

  it('con el panel ya abierto, el mismo comando devuelve el foco al campo', async () => {
    const u = usuario()
    render(<App />)
    await u.click(screen.getByRole('heading', { level: 1 }))
    expect(campo()).not.toHaveFocus()
    await u.click(screen.getByRole('menuitem', { name: 'Editar' }))
    await u.click(screen.getByRole('menuitem', { name: 'Buscar en el portfolio' }))
    expect(campo()).toHaveFocus()
  })
})
