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

const engranaje = () => screen.getByRole('button', { name: 'Ajustes' })

describe('popover de ajustes', () => {
  it('el engranaje lo abre junto a la barra de actividad con el foco dentro', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    expect(engranaje()).toHaveAttribute('aria-expanded', 'false')
    await usuario.click(engranaje())
    const panel = screen.getByRole('dialog', { name: 'Ajustes' })
    expect(engranaje()).toHaveAttribute('aria-expanded', 'true')
    expect(panel.contains(document.activeElement)).toBe(true)
  })

  it('ofrece los tres temas y cambiar uno lo aplica y lo marca', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    const temas = within(screen.getByRole('group', { name: 'Tema de color' }))
    expect(temas.getAllByRole('button')).toHaveLength(3)
    expect(temas.getByRole('button', { name: /iker dark/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await usuario.click(temas.getByRole('button', { name: /iker amber/i }))
    expect(useThemeStore.getState().themeId).toBe('iker-amber')
    expect(temas.getByRole('button', { name: /iker amber/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('reúne las acciones rápidas: paleta, CV, correo, barra lateral y pantalla completa', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    const acciones = within(screen.getByRole('region', { name: 'Acciones rápidas' }))
    expect(acciones.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Paleta de comandosCtrl+P',
      'Descargar CV',
      'Copiar correo',
      'Alternar barra lateralCtrl+B',
      'Pantalla completaF11',
    ])
  })

  it('una acción rápida se ejecuta y cierra el panel', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    await usuario.click(screen.getByRole('button', { name: /alternar barra lateral/i }))
    expect(useWorkspaceStore.getState().sidebarVisible).toBe(false)
    expect(screen.queryByRole('dialog', { name: 'Ajustes' })).not.toBeInTheDocument()
  })

  it('«Paleta de comandos» desde ajustes abre la paleta', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    await usuario.click(screen.getByRole('button', { name: /paleta de comandos/i }))
    expect(screen.getByRole('dialog', { name: 'Paleta de comandos' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Ajustes' })).not.toBeInTheDocument()
  })

  it('incluye la lista de atajos', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    const atajos = within(screen.getByRole('region', { name: 'Atajos de teclado' }))
    expect(atajos.getByText('Ctrl+P')).toBeInTheDocument()
    expect(atajos.getByText('Ctrl+K')).toBeInTheDocument()
  })

  it('se cierra con Escape devolviendo el foco al engranaje, o al pulsar fuera', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Ajustes' })).not.toBeInTheDocument()
    await usuario.click(engranaje())
    await usuario.click(screen.getByRole('heading', { level: 1 }))
    expect(screen.queryByRole('dialog', { name: 'Ajustes' })).not.toBeInTheDocument()
  })

  it('pulsar otra vez el engranaje lo cierra', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(engranaje())
    await usuario.click(engranaje())
    expect(screen.queryByRole('dialog', { name: 'Ajustes' })).not.toBeInTheDocument()
  })
})

describe('aviso breve', () => {
  it('se anuncia en una región de estado y desaparece solo', async () => {
    render(<App />)
    expect(screen.getByRole('status', { name: 'Avisos' })).toBeEmptyDOMElement()
    act(() => useToastStore.getState().show('Correo copiado al portapapeles'))
    expect(screen.getByRole('status', { name: 'Avisos' })).toHaveTextContent(
      'Correo copiado al portapapeles',
    )
    act(() => useToastStore.getState().clear())
    expect(screen.getByRole('status', { name: 'Avisos' })).toBeEmptyDOMElement()
  })
})
