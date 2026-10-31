import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getUi } from '@/content'
import { useViewStore } from '@/store/view'
import { WindowButtons } from './WindowButtons'

const chistes = getUi().titleBar.closeJokes
const mensaje = () => screen.getByRole('status')

describe('colores y estructura', () => {
  it('muestra cerrar, minimizar y pantalla completa con sus colores', () => {
    render(<WindowButtons />)
    const colores = {
      Cerrar: 'rgb(255, 95, 87)',
      Minimizar: 'rgb(254, 188, 46)',
      'Pantalla completa': 'rgb(40, 200, 64)',
    }
    for (const [nombre, color] of Object.entries(colores)) {
      expect(screen.getByRole('button', { name: nombre })).toHaveStyle({
        backgroundColor: color,
      })
    }
  })

  it('agrupa los botones bajo una etiqueta accesible', () => {
    render(<WindowButtons />)
    expect(
      screen.getByRole('group', { name: 'Controles de ventana' }),
    ).toBeInTheDocument()
  })

  it('solo minimizar sigue sin función', () => {
    render(<WindowButtons />)
    expect(screen.getByRole('button', { name: 'Minimizar' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Cerrar' })).not.toHaveAttribute(
      'aria-disabled',
    )
    expect(screen.getByRole('button', { name: 'Pantalla completa' })).not.toHaveAttribute(
      'aria-disabled',
    )
  })
})

describe('botón rojo: mensajes graciosos', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => vi.useRealTimers())

  it('al pulsar muestra «No puedes cerrar un portfolio.» junto a los botones', async () => {
    const usuario = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<WindowButtons />)
    expect(mensaje()).toBeEmptyDOMElement()
    await usuario.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(mensaje()).toHaveTextContent('No puedes cerrar un portfolio.')
  })

  it('cada pulsación enseña un mensaje distinto, en orden, y da la vuelta al terminar', async () => {
    const usuario = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<WindowButtons />)
    const cerrar = screen.getByRole('button', { name: 'Cerrar' })
    const vistos: string[] = []
    for (let i = 0; i < chistes.length + 1; i++) {
      await usuario.click(cerrar)
      vistos.push(mensaje().textContent ?? '')
    }
    expect(vistos.slice(0, chistes.length)).toEqual([...chistes])
    expect(vistos[chistes.length]).toBe(chistes[0])
    for (let i = 1; i < vistos.length; i++) expect(vistos[i]).not.toBe(vistos[i - 1])
  })

  it('el mensaje desaparece solo pasados unos segundos', async () => {
    const usuario = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<WindowButtons />)
    await usuario.click(screen.getByRole('button', { name: 'Cerrar' }))
    act(() => void vi.advanceTimersByTime(5000))
    expect(mensaje()).toBeEmptyDOMElement()
  })

  it('un mensaje nuevo reinicia el plazo del anterior', async () => {
    const usuario = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<WindowButtons />)
    const cerrar = screen.getByRole('button', { name: 'Cerrar' })
    await usuario.click(cerrar)
    act(() => void vi.advanceTimersByTime(3000))
    await usuario.click(cerrar)
    act(() => void vi.advanceTimersByTime(3000))
    expect(mensaje()).toHaveTextContent(chistes[1] as string)
  })

  it('los mensajes son cortos para caber en el hueco: sin repetidos y de menos de 50 caracteres', () => {
    expect(chistes.length).toBeGreaterThanOrEqual(8)
    expect(new Set(chistes).size).toBe(chistes.length)
    for (const chiste of chistes) expect(chiste.length, chiste).toBeLessThan(50)
  })

  it('se anuncian a los lectores de pantalla en una región de estado', () => {
    render(<WindowButtons />)
    expect(mensaje()).toHaveAttribute('role', 'status')
    expect(mensaje()).toHaveClass('truncate')
  })
})

describe('botón verde: pantalla completa', () => {
  const pedir = vi.fn().mockResolvedValue(undefined)
  const salir = vi.fn().mockResolvedValue(undefined)

  beforeEach(() => {
    pedir.mockClear()
    salir.mockClear()
    Object.defineProperty(document, 'fullscreenEnabled', {
      value: true,
      configurable: true,
    })
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      configurable: true,
    })
    document.documentElement.requestFullscreen = pedir
    document.exitFullscreen = salir
    useViewStore.getState().setFullscreen(false)
  })

  it('al pulsarlo pide la pantalla completa', async () => {
    const usuario = userEvent.setup()
    render(<WindowButtons />)
    await usuario.click(screen.getByRole('button', { name: 'Pantalla completa' }))
    expect(pedir).toHaveBeenCalledOnce()
  })

  it('en pantalla completa cambia su nombre y su estado, y al pulsarlo sale', async () => {
    const usuario = userEvent.setup()
    render(<WindowButtons />)
    act(() => useViewStore.getState().setFullscreen(true))
    Object.defineProperty(document, 'fullscreenElement', {
      value: document.documentElement,
      configurable: true,
    })
    const boton = screen.getByRole('button', { name: 'Salir de pantalla completa' })
    expect(boton).toHaveAttribute('aria-pressed', 'true')
    await usuario.click(boton)
    expect(salir).toHaveBeenCalledOnce()
  })

  it('fuera de pantalla completa indica que no está activado', () => {
    render(<WindowButtons />)
    expect(screen.getByRole('button', { name: 'Pantalla completa' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
