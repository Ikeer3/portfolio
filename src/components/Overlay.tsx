import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface OverlayProps {
  titulo: string // nombre accesible del diálogo
  alCerrar: () => void
  children: ReactNode
  anclaje?: 'centro' | 'arriba' // posición del panel
  ancho?: string // clase de ancho máximo, por ejemplo "max-w-xl"
  enfoqueInicial?: string // selector del elemento que recibe el foco al abrir
}

// Diálogo modal accesible: fondo que cierra al pulsar, foco atrapado dentro, Escape para
// cerrar y devolución del foco al elemento que lo tenía antes de abrir.
export function Overlay({
  titulo,
  alCerrar,
  children,
  anclaje = 'centro',
  ancho = 'max-w-xl',
  enfoqueInicial,
}: OverlayProps) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null
    const inicial = enfoqueInicial
      ? panel.current?.querySelector<HTMLElement>(enfoqueInicial)
      : null
    const primero = inicial ?? panel.current?.querySelector<HTMLElement>(ENFOCABLES)
    ;(primero ?? panel.current)?.focus()
    return () => anterior?.focus?.()
  }, [enfoqueInicial])

  const alTeclear = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key === 'Escape') {
      evento.preventDefault()
      evento.stopPropagation()
      alCerrar()
      return
    }
    if (evento.key !== 'Tab' || !panel.current) return
    // Foco atrapado: Tab y Mayús+Tab dan la vuelta dentro del diálogo
    const elementos = [...panel.current.querySelectorAll<HTMLElement>(ENFOCABLES)]
    const primero = elementos[0]
    const ultimo = elementos[elementos.length - 1]
    if (!primero || !ultimo) {
      evento.preventDefault()
      return
    }
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault()
      ultimo.focus()
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault()
      primero.focus()
    }
  }

  return createPortal(
    // El clic en el fondo es una comodidad para el ratón; con teclado se cierra con Escape
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-black/50 p-4 ${
        anclaje === 'arriba' ? 'items-start pt-[12vh]' : 'items-center'
      }`}
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar()
      }}
    >
      {/* El diálogo gestiona Tab (foco atrapado) y Escape: es el patrón WAI-ARIA de diálogo modal */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        onKeyDown={alTeclear}
        className={`flex max-h-[80vh] w-full ${ancho} flex-col overflow-hidden rounded-lg border border-line bg-sidebar text-fg shadow-2xl`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
