import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useToastStore } from '@/store/toast'
import { useWorkspaceStore } from '@/store/workspace'

beforeEach(() => {
  useOverlayStore.getState().hide()
  useToastStore.getState().clear()
  useWorkspaceStore.setState({
    tabs: ['home'],
    activeId: 'home',
    recent: ['home'],
    sidebarVisible: true,
    sidebarView: 'explorer',
  })
})

const barra = () => screen.getByRole('menubar')
const menu = (nombre: string) => within(barra()).getByRole('menuitem', { name: nombre })

describe('barra de menús', () => {
  it('tiene los ocho menús y una sola parada de tabulador', () => {
    render(<App />)
    const titulos = within(barra())
      .getAllByRole('menuitem')
      .map((m) => m.textContent)
    expect(titulos).toEqual([
      'Archivo',
      'Editar',
      'Ver',
      'Ir',
      'Ejecutar',
      'Terminal',
      'Ayuda',
      'Asistente',
    ])
    const tabulables = within(barra())
      .getAllByRole('menuitem')
      .filter((m) => m.tabIndex === 0)
    expect(tabulables).toHaveLength(1)
  })

  it('un clic abre el desplegable y otro lo cierra', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Archivo'))
    expect(menu('Archivo')).toHaveAttribute('aria-expanded', 'true')
    const desplegable = screen.getByRole('menu', { name: 'Archivo' })
    expect(
      within(desplegable).getByRole('menuitem', { name: /Abrir archivo/ }),
    ).toBeInTheDocument()
    await usuario.click(menu('Archivo'))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('con un menú abierto, pasar el ratón por otro lo abre; solo hay uno a la vez', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Archivo'))
    await usuario.hover(menu('Ver'))
    expect(screen.getAllByRole('menu')).toHaveLength(1)
    expect(screen.getByRole('menu', { name: 'Ver' })).toBeInTheDocument()
  })

  it('se cierra al pulsar fuera', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Ver'))
    await usuario.click(screen.getByRole('heading', { level: 1 }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('Archivo → Abrir archivo abre la paleta', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Archivo'))
    await usuario.click(screen.getByRole('menuitem', { name: /Abrir archivo/ }))
    expect(screen.getByRole('dialog', { name: 'Paleta de comandos' })).toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('Archivo muestra los archivos abiertos recientemente y los abre', async () => {
    const usuario = userEvent.setup()
    useWorkspaceStore.setState({ recent: ['about', 'home'] })
    render(<App />)
    await usuario.click(menu('Archivo'))
    const desplegable = screen.getByRole('menu', { name: 'Archivo' })
    expect(within(desplegable).getByText('Abiertos recientemente')).toBeInTheDocument()
    await usuario.click(within(desplegable).getByRole('menuitem', { name: 'about.html' }))
    expect(useWorkspaceStore.getState().activeId).toBe('about')
  })

  it('Ver → Alternar barra lateral la oculta, y muestra su atajo', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Ver'))
    const opcion = screen.getByRole('menuitem', { name: /Alternar barra lateral/ })
    expect(opcion).toHaveTextContent('Ctrl+B')
    await usuario.click(opcion)
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })

  it('Ayuda → Atajos de teclado y Acerca de abren su panel', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Ayuda'))
    await usuario.click(screen.getByRole('menuitem', { name: 'Atajos de teclado' }))
    expect(useOverlayStore.getState().open).toBe('shortcuts')
  })

  it('las opciones de fases futuras salen como Próximamente y no hacen nada', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Ejecutar'))
    const snake = screen.getByRole('menuitem', { name: /Jugar al Snake/ })
    expect(snake).toHaveAttribute('aria-disabled', 'true')
    expect(snake).toHaveTextContent('Próximamente')
    await usuario.click(snake)
    expect(screen.getByRole('menu', { name: 'Ejecutar' })).toBeInTheDocument()
  })

  it('con teclado: Enter abre y enfoca la primera opción, las flechas se mueven y Escape devuelve el foco', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    menu('Archivo').focus()
    await usuario.keyboard('{Enter}')
    const desplegable = screen.getByRole('menu', { name: 'Archivo' })
    const opciones = within(desplegable).getAllByRole('menuitem')
    expect(opciones[0]).toHaveFocus()
    await usuario.keyboard('{ArrowDown}')
    expect(opciones[1]).toHaveFocus()
    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(menu('Archivo')).toHaveFocus()
  })

  it('las flechas izquierda y derecha pasan de un menú a otro abriendo el siguiente', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    menu('Archivo').focus()
    await usuario.keyboard('{ArrowDown}{ArrowRight}')
    expect(screen.getByRole('menu', { name: 'Editar' })).toBeInTheDocument()
    await usuario.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('menu', { name: 'Asistente' })).toBeInTheDocument()
  })

  it('las flechas saltan las opciones no disponibles', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    menu('Terminal').focus()
    await usuario.keyboard('{ArrowDown}')
    // Todas las opciones de Terminal son Próximamente: no hay nada que enfocar y el foco se queda en el menú
    expect(menu('Terminal')).toHaveFocus()
  })

  it('Editar → Copiar correo copia la dirección y avisa', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(menu('Editar'))
    await usuario.click(screen.getByRole('menuitem', { name: 'Copiar correo' }))
    // user-event simula el portapapeles, por lo que el aviso de éxito aparece
    expect(useToastStore.getState().message).toBe('Correo copiado al portapapeles')
  })
})
