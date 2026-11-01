import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { useSearchStore } from '@/store/search'
import { useWorkspaceStore } from '@/store/workspace'
import { DURACION_RESALTADO_MS } from './useScrollToTarget'

const scrollIntoView = vi.fn()

beforeEach(() => {
  vi.useFakeTimers()
  Element.prototype.scrollIntoView = scrollIntoView
  scrollIntoView.mockClear()
  useSearchStore.setState({ consulta: '', objetivo: null })
  useWorkspaceStore.setState({ tabs: ['home'], activeId: 'home', recent: ['home'] })
})
afterEach(() => vi.useRealTimers())

const llevarA = (fileId: 'projects' | 'skills' | 'experience', ancla: string) =>
  act(() => {
    useWorkspaceStore.getState().openFile(fileId)
    useSearchStore.getState().ir(fileId, ancla)
  })

describe('llevar a la coincidencia', () => {
  it('abre la pestaña, desplaza hasta el elemento centrado, lo resalta y le da el foco', () => {
    render(<App />)
    llevarA('projects', 'proyecto-hundir-flota')
    const tarjeta = document.getElementById('proyecto-hundir-flota') as HTMLElement
    expect(
      screen.getByRole('tab', { name: /projects\.js/, selected: true }),
    ).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'smooth' })
    expect(tarjeta).toHaveAttribute('data-resultado')
    expect(tarjeta).toHaveFocus()
  })

  it('el resaltado desaparece solo y no deja atributos de más', () => {
    render(<App />)
    llevarA('projects', 'proyecto-formula1')
    const tarjeta = document.getElementById('proyecto-formula1') as HTMLElement
    expect(tarjeta).toHaveAttribute('tabindex', '-1')
    act(() => void vi.advanceTimersByTime(DURACION_RESALTADO_MS + 50))
    expect(tarjeta).not.toHaveAttribute('data-resultado')
    expect(tarjeta).not.toHaveAttribute('tabindex')
  })

  it('el destino se consume: no se repite al volver a la pestaña', () => {
    render(<App />)
    llevarA('skills', 'habilidades-datos')
    expect(useSearchStore.getState().objetivo).toBeNull()
  })

  it('funciona también con la pestaña ya abierta, tantas veces como se elija', () => {
    render(<App />)
    llevarA('experience', 'hito-amazon')
    act(() =>
      useSearchStore.getState().ir('experience', 'certificacion-wordpress-credits'),
    )
    expect(document.getElementById('certificacion-wordpress-credits')).toHaveAttribute(
      'data-resultado',
    )
    expect(scrollIntoView).toHaveBeenCalledTimes(2)
  })

  it('con «reducir movimiento» el desplazamiento no es suave', () => {
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta.includes('reduce'),
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    render(<App />)
    llevarA('projects', 'proyecto-moodboard')
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'auto' })
    vi.unstubAllGlobals()
  })

  it('un ancla que no existe no rompe nada y se descarta', () => {
    render(<App />)
    llevarA('projects', 'no-existe')
    expect(screen.getByRole('tabpanel')).toBeInTheDocument()
    expect(useSearchStore.getState().objetivo).toBeNull()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('un destino de otro archivo no se aplica a la pestaña activa', () => {
    render(<App />)
    act(() => useSearchStore.getState().ir('skills', 'habilidades-datos'))
    expect(scrollIntoView).not.toHaveBeenCalled()
    expect(useSearchStore.getState().objetivo).not.toBeNull()
  })
})
