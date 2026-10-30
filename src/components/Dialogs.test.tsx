import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useWorkspaceStore } from '@/store/workspace'

beforeEach(() => {
  useOverlayStore.getState().hide()
  useWorkspaceStore.setState({ tabs: ['home'], activeId: 'home', recent: ['home'] })
})

describe('diálogo de atajos', () => {
  it('lista los seis atajos con su tecla y avisa de los que aún no funcionan', async () => {
    useOverlayStore.getState().show('shortcuts')
    render(<App />)
    const dialogo = screen.getByRole('dialog', { name: 'Atajos de teclado' })
    for (const tecla of ['Ctrl+P', 'Ctrl+B', 'Ctrl+`', 'Ctrl+K', 'Esc', '↑ / ↓']) {
      expect(within(dialogo).getByText(tecla)).toBeInTheDocument()
    }
    // Terminal y asistente todavía no existen: se indica en lugar de prometerlos
    expect(within(dialogo).getAllByText('Próximamente')).toHaveLength(2)
  })

  it('explica cuál es la tecla del acento grave en un teclado español', () => {
    useOverlayStore.getState().show('shortcuts')
    render(<App />)
    expect(screen.getByText(/tecla de º, a la izquierda del 1/)).toBeInTheDocument()
  })

  it('se abre desde Ayuda y se cierra con el botón o con Escape', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(screen.getByRole('menuitem', { name: 'Ayuda' }))
    await usuario.click(screen.getByRole('menuitem', { name: 'Atajos de teclado' }))
    expect(screen.getByRole('dialog', { name: 'Atajos de teclado' })).toBeInTheDocument()
    await usuario.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Cerrar' }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('menuitem', { name: 'Ayuda' }))
    await usuario.click(screen.getByRole('menuitem', { name: 'Atajos de teclado' }))
    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('diálogo Acerca de', () => {
  it('presenta el portfolio sin mencionar las tecnologías con las que está hecho', () => {
    useOverlayStore.getState().show('about')
    render(<App />)
    const dialogo = screen.getByRole('dialog', { name: 'Acerca de este portfolio' })
    expect(
      within(dialogo).getByText(/desarrollador multiplataforma en formación/),
    ).toBeInTheDocument()
    expect(dialogo).not.toHaveTextContent(/react|vite|tailwind|typescript/i)
  })

  it('enlaza al repositorio en una pestaña nueva con rel seguro', () => {
    useOverlayStore.getState().show('about')
    render(<App />)
    const enlace = screen.getByRole('link', { name: /ver el código en github/i })
    expect(enlace).toHaveAttribute('href', 'https://github.com/Ikeer3/portfolio')
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('solo hay un panel a la vez: abrir la paleta cierra Acerca de', async () => {
    const usuario = userEvent.setup()
    useOverlayStore.getState().show('about')
    render(<App />)
    useOverlayStore.getState().show('palette')
    await screen.findByRole('dialog', { name: 'Paleta de comandos' })
    expect(
      screen.queryByRole('dialog', { name: 'Acerca de este portfolio' }),
    ).not.toBeInTheDocument()
    await usuario.keyboard('{Escape}')
  })
})
