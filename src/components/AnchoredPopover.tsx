import {
  useCallback,
  useEffect,
  useRef,
  type FocusEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { useDismiss } from '@/hooks/useDismiss'
import { useOverlayStore } from '@/store/overlays'

interface AnchoredPopoverProps {
  titulo: string // nombre accesible y encabezado
  etiquetaCerrar: string
  // Elemento que contiene el botón que lo abre y el panel: pulsar ese botón no cuenta como «fuera»
  ancla: RefObject<HTMLElement | null>
  alCerrar: () => void // devuelve el foco al botón que lo abrió
  alineacion: 'arriba' | 'abajo' // se pega al borde superior o al inferior de su botón
  children: ReactNode
}

// Panel flotante no modal junto a un botón de la barra de actividad. Se cierra con Escape,
// al pulsar fuera, al volver a pulsar su botón o al sacar el foco del panel.
export function AnchoredPopover({
  titulo,
  etiquetaCerrar,
  ancla,
  alCerrar,
  alineacion,
  children,
}: AnchoredPopoverProps) {
  const hide = useOverlayStore((estado) => estado.hide)
  const panel = useRef<HTMLDivElement>(null)

  const cerrar = useCallback(() => {
    hide()
    alCerrar()
  }, [hide, alCerrar])
  useDismiss(ancla, true, cerrar)

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('button, a[href]')?.focus()
  }, [])

  const alPerderFoco = (evento: FocusEvent<HTMLDivElement>) => {
    const destino = evento.relatedTarget as Node | null
    // El foco que pasa al botón de origen no cuenta como salir: su clic ya se ocupa de cerrar
    if (destino && !ancla.current?.contains(destino)) hide()
  }

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={titulo}
      onBlur={alPerderFoco}
      className={`absolute ${
        alineacion === 'abajo' ? 'bottom-0' : 'top-0'
      } left-full z-40 ml-1 flex max-h-[80vh] w-80 flex-col overflow-y-auto rounded-md border border-line bg-sidebar text-fg shadow-2xl`}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <h2 className="text-xs font-semibold tracking-wider text-fg-muted uppercase">
          {titulo}
        </h2>
        <button
          type="button"
          onClick={cerrar}
          className="rounded px-2 py-0.5 text-[0.8125rem] hover:bg-hover"
        >
          {etiquetaCerrar}
        </button>
      </div>
      {children}
    </div>
  )
}
