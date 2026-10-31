import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useToastStore } from '@/store/toast'
import { useViewStore, ZOOM_MAX, ZOOM_MIN } from '@/store/view'

const pulsar = (init: KeyboardEventInit) => {
  const evento = new KeyboardEvent('keydown', {
    ctrlKey: true,
    cancelable: true,
    ...init,
  })
  act(() => void window.dispatchEvent(evento))
  return evento
}

beforeEach(() => {
  useOverlayStore.getState().hide()
  useToastStore.getState().clear()
})
afterEach(() => useViewStore.getState().resetZoom())

describe('atajos de zoom', () => {
  it('Ctrl++ acerca, Ctrl+- aleja y Ctrl+0 restablece, cancelando el zoom del navegador', () => {
    render(<App />)
    expect(pulsar({ key: '+' }).defaultPrevented).toBe(true)
    expect(useViewStore.getState().zoom).toBe(110)
    expect(pulsar({ key: '-' }).defaultPrevented).toBe(true)
    expect(pulsar({ key: '-' }).defaultPrevented).toBe(true)
    expect(useViewStore.getState().zoom).toBe(90)
    expect(pulsar({ key: '0' }).defaultPrevented).toBe(true)
    expect(useViewStore.getState().zoom).toBe(100)
  })

  it('también funciona con = y con Mayús, como en un teclado inglés', () => {
    render(<App />)
    pulsar({ key: '=' })
    pulsar({ key: '+', shiftKey: true })
    expect(useViewStore.getState().zoom).toBe(120)
  })

  it('avisa del porcentaje con el aviso breve', () => {
    render(<App />)
    pulsar({ key: '+' })
    expect(
      screen.getAllByRole('status').some((r) => r.textContent === 'Zoom: 110 %'),
    ).toBe(true)
  })

  it('en el límite superior no intercepta: sigue el zoom del navegador, que llega más lejos', () => {
    render(<App />)
    for (let i = 0; i < 5; i++) pulsar({ key: '+' })
    expect(useViewStore.getState().zoom).toBe(ZOOM_MAX)
    expect(pulsar({ key: '+' }).defaultPrevented).toBe(false)
  })

  it('en el límite inferior tampoco intercepta', () => {
    render(<App />)
    for (let i = 0; i < 3; i++) pulsar({ key: '-' })
    expect(useViewStore.getState().zoom).toBe(ZOOM_MIN)
    expect(pulsar({ key: '-' }).defaultPrevented).toBe(false)
  })

  it('con el zoom en 100 %, Ctrl+0 no se intercepta y el navegador restablece el suyo', () => {
    render(<App />)
    expect(pulsar({ key: '0' }).defaultPrevented).toBe(false)
  })

  it('responde también con un panel abierto, a diferencia de Ctrl+B', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.keyboard('{Control>}p{/Control}')
    pulsar({ key: '+' })
    expect(useViewStore.getState().zoom).toBe(110)
  })

  it('el menú Ver muestra los atajos y desactiva Acercar en el máximo', async () => {
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(screen.getByRole('menuitem', { name: 'Ver' }))
    let menu = screen.getByRole('menu', { name: 'Ver' })
    expect(within(menu).getByRole('menuitem', { name: /Acercar/ })).toHaveTextContent(
      'Ctrl++',
    )
    expect(within(menu).getByRole('menuitem', { name: /Alejar/ })).toHaveTextContent(
      'Ctrl+-',
    )
    expect(
      within(menu).getByRole('menuitem', { name: /Restablecer zoom/ }),
    ).toHaveAttribute('aria-disabled', 'true')
    await usuario.keyboard('{Escape}')
    for (let i = 0; i < 5; i++) pulsar({ key: '+' })
    await usuario.click(screen.getByRole('menuitem', { name: 'Ver' }))
    menu = screen.getByRole('menu', { name: 'Ver' })
    expect(within(menu).getByRole('menuitem', { name: /Acercar/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('aparecen en el diálogo de atajos', () => {
    useOverlayStore.getState().show('shortcuts')
    render(<App />)
    const dialogo = screen.getByRole('dialog', { name: 'Atajos de teclado' })
    for (const texto of ['Ctrl++', 'Ctrl+-', 'Ctrl+0']) {
      expect(within(dialogo).getByText(texto)).toBeInTheDocument()
    }
  })
})
