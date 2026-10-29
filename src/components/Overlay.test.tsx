import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Overlay } from './Overlay'

function Ejemplo({ alCerrar = () => {} }: { alCerrar?: () => void }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <button onClick={() => setAbierto(true)}>Abrir</button>
      {abierto && (
        <Overlay
          titulo="Prueba"
          alCerrar={() => {
            alCerrar()
            setAbierto(false)
          }}
        >
          <button>Primero</button>
          <button>Segundo</button>
        </Overlay>
      )}
    </>
  )
}

describe('Overlay', () => {
  it('es un diálogo modal con nombre accesible y enfoca el primer elemento', async () => {
    const usuario = userEvent.setup()
    render(<Ejemplo />)
    await usuario.click(screen.getByRole('button', { name: 'Abrir' }))
    const dialogo = screen.getByRole('dialog', { name: 'Prueba' })
    expect(dialogo).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('button', { name: 'Primero' })).toHaveFocus()
  })

  it('atrapa el foco: Tab da la vuelta al llegar al final y Mayús+Tab al principio', async () => {
    const usuario = userEvent.setup()
    render(<Ejemplo />)
    await usuario.click(screen.getByRole('button', { name: 'Abrir' }))
    await usuario.tab()
    expect(screen.getByRole('button', { name: 'Segundo' })).toHaveFocus()
    await usuario.tab()
    expect(screen.getByRole('button', { name: 'Primero' })).toHaveFocus()
    await usuario.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Segundo' })).toHaveFocus()
  })

  it('Escape lo cierra y devuelve el foco al botón que lo abrió', async () => {
    const usuario = userEvent.setup()
    const alCerrar = vi.fn()
    render(<Ejemplo alCerrar={alCerrar} />)
    const abrir = screen.getByRole('button', { name: 'Abrir' })
    await usuario.click(abrir)
    await usuario.keyboard('{Escape}')
    expect(alCerrar).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(abrir).toHaveFocus()
  })

  it('pulsar el fondo lo cierra, pero pulsar dentro del panel no', async () => {
    const usuario = userEvent.setup()
    const alCerrar = vi.fn()
    render(<Ejemplo alCerrar={alCerrar} />)
    await usuario.click(screen.getByRole('button', { name: 'Abrir' }))
    await usuario.click(screen.getByRole('button', { name: 'Segundo' }))
    expect(alCerrar).not.toHaveBeenCalled()
    await usuario.click(screen.getByRole('dialog').parentElement as HTMLElement)
    expect(alCerrar).toHaveBeenCalledOnce()
  })
})
