import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useThemeStore } from '@/store/theme'
import { useToastStore } from '@/store/toast'
import { useWorkspaceStore } from '@/store/workspace'

beforeEach(() => {
  useOverlayStore.getState().hide()
  useToastStore.getState().clear()
  useThemeStore.getState().setTheme('iker-dark')
  useWorkspaceStore.setState({
    tabs: ['home'],
    activeId: 'home',
    recent: ['home'],
    sidebarVisible: true,
    sidebarView: 'explorer',
  })
})

const abrir = async (usuario: ReturnType<typeof userEvent.setup>) => {
  await usuario.keyboard('{Control>}p{/Control}')
  return screen.getByRole('dialog', { name: 'Paleta de comandos' })
}

describe('atajos globales', () => {
  it('Ctrl+P abre la paleta y cancela la impresión del navegador', () => {
    render(<App />)
    const evento = new KeyboardEvent('keydown', {
      key: 'p',
      ctrlKey: true,
      cancelable: true,
    })
    act(() => void window.dispatchEvent(evento))
    expect(evento.defaultPrevented).toBe(true)
    expect(screen.getByRole('dialog', { name: 'Paleta de comandos' })).toBeInTheDocument()
  })

  it('Ctrl+B alterna la barra lateral', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.keyboard('{Control>}b{/Control}')
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    await usuario.keyboard('{Control>}b{/Control}')
    expect(screen.getByRole('complementary')).toBeInTheDocument()
  })

  it('Ctrl+K y Ctrl+` no se interceptan mientras terminal y asistente no existan', () => {
    render(<App />)
    for (const init of [
      { key: 'k', ctrlKey: true },
      { key: 'Dead', code: 'Backquote', ctrlKey: true },
    ]) {
      const evento = new KeyboardEvent('keydown', { ...init, cancelable: true })
      act(() => void window.dispatchEvent(evento))
      expect(evento.defaultPrevented).toBe(false)
    }
  })

  it('con un panel abierto, Ctrl+B no actúa por detrás', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await abrir(usuario)
    await usuario.keyboard('{Control>}b{/Control}')
    expect(useWorkspaceStore.getState().sidebarVisible).toBe(true)
  })

  it('el buscador de la barra de título abre la paleta', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(
      screen.getByRole('button', { name: 'Buscar archivos y comandos' }),
    )
    expect(screen.getByRole('dialog', { name: 'Paleta de comandos' })).toBeInTheDocument()
  })
})

describe('paleta de comandos', () => {
  it('es un combobox con lista de opciones y el foco en el campo', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    const dialogo = await abrir(usuario)
    const campo = within(dialogo).getByRole('combobox')
    expect(campo).toHaveFocus()
    expect(campo).toHaveAttribute('aria-expanded', 'true')
    expect(within(dialogo).getByRole('listbox')).toBeInTheDocument()
    expect(within(dialogo).getAllByRole('option').length).toBeGreaterThan(10)
    expect(campo.getAttribute('aria-activedescendant')).toBeTruthy()
  })

  it('al escribir filtra y Enter ejecuta el comando elegido (cambiar tema)', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await abrir(usuario)
    await usuario.keyboard('cambiar tema{Enter}')
    expect(useThemeStore.getState().themeId).toBe('iker-light')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useToastStore.getState().message).toBe('Tema: Iker Light')
  })

  it('abre un archivo escribiendo parte de su título, sin tildes', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await abrir(usuario)
    await usuario.keyboard('sobre mi{Enter}')
    expect(useWorkspaceStore.getState().activeId).toBe('about')
  })

  it('las flechas recorren las opciones y saltan las que están como Próximamente', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    const dialogo = await abrir(usuario)
    await usuario.keyboard('terminal')
    const opciones = within(dialogo).getAllByRole('option')
    expect(opciones.every((o) => o.getAttribute('aria-disabled') === 'true')).toBe(true)
    expect(within(dialogo).getAllByText('Próximamente').length).toBeGreaterThan(0)
    const campo = within(dialogo).getByRole('combobox')
    expect(campo).not.toHaveAttribute('aria-activedescendant')
    await usuario.keyboard('{Enter}')
    expect(screen.getByRole('dialog')).toBeInTheDocument() // no se ejecuta nada
  })

  it('ArrowDown y ArrowUp mueven la selección dando la vuelta', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    const dialogo = await abrir(usuario)
    const seleccionada = () =>
      within(dialogo)
        .getAllByRole('option')
        .findIndex((o) => o.getAttribute('aria-selected') === 'true')
    expect(seleccionada()).toBe(0)
    await usuario.keyboard('{ArrowDown}')
    expect(seleccionada()).toBe(1)
    await usuario.keyboard('{ArrowUp}{ArrowUp}')
    // La última opción elegible: las «Próximamente» quedan en medio y se saltan
    const opciones = within(dialogo).getAllByRole('option')
    const ultima = opciones.findLastIndex(
      (o) => o.getAttribute('aria-disabled') !== 'true',
    )
    expect(opciones[ultima]).toHaveTextContent('README.md')
    expect(seleccionada()).toBe(ultima)
  })

  it('un clic en una opción la ejecuta', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    const dialogo = await abrir(usuario)
    await usuario.click(within(dialogo).getByRole('option', { name: /contact\.css/ }))
    expect(useWorkspaceStore.getState().activeId).toBe('contact')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sin resultados lo dice, y Escape la cierra devolviendo el foco', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    const boton = screen.getByRole('button', { name: 'Buscar archivos y comandos' })
    await usuario.click(boton)
    await usuario.keyboard('zzzzqq')
    expect(within(screen.getByRole('dialog')).getByRole('status')).toHaveTextContent(
      'Sin resultados para «zzzzqq»',
    )
    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(boton).toHaveFocus()
  })

  it('cada apertura empieza con la búsqueda vacía', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    const dialogo = await abrir(usuario)
    await usuario.keyboard('tema')
    await usuario.keyboard('{Escape}')
    const otra = await abrir(usuario)
    expect(within(otra).getByRole('combobox')).toHaveValue('')
    expect(dialogo).not.toBe(otra)
  })
})
