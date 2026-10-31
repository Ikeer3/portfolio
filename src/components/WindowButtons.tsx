import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useUi } from '@/content'
import { runCommand } from '@/lib/commands/definitions'
import { useViewStore } from '@/store/view'

// Colores fijos de los semáforos de ventana: no cambian con el tema
type BotonId = 'close' | 'minimize' | 'fullscreen'

const COLORES: Record<BotonId, string> = {
  close: '#ff5f57',
  minimize: '#febc2e',
  fullscreen: '#28c840',
}

const GLIFOS: Record<BotonId, ReactNode> = {
  close: <path d="m3.5 3.5 5 5m0-5-5 5" />,
  minimize: <path d="M3 6h6" />,
  fullscreen: (
    <path
      d="M3.5 3.5h3.2L3.5 6.7z M8.5 8.5H5.3l3.2-3.2z"
      fill="currentColor"
      stroke="none"
    />
  ),
}

const ORDEN: readonly BotonId[] = ['close', 'minimize', 'fullscreen']
const DURACION_MENSAJE_MS = 4500

// Botones de ventana y, a su derecha, el mensaje que deja el botón rojo. El verde alterna la
// pantalla completa; el amarillo activa el modo zen. El icono aparece al pasar el cursor o
// enfocar, como en un sistema de escritorio.
export function WindowButtons() {
  const ui = useUi().titleBar
  const pantallaCompleta = useViewStore((estado) => estado.fullscreen)
  const zen = useViewStore((estado) => estado.zen)
  const minimizar = useRef<HTMLButtonElement>(null)
  const [mensaje, setMensaje] = useState('')
  const siguiente = useRef(0)
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(temporizador.current), [])

  // Al entrar o salir del modo zen desde un menú que desaparece, el foco se perdería:
  // se lleva al botón amarillo, que es el que permite volver
  const primeraVez = useRef(true)
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false
      return
    }
    if (document.activeElement === document.body) minimizar.current?.focus()
  }, [zen])

  // Cada pulsación muestra el siguiente mensaje, en orden y dando la vuelta
  const intentarCerrar = () => {
    const chistes = ui.closeJokes
    setMensaje(chistes[siguiente.current % chistes.length] ?? '')
    siguiente.current += 1
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => setMensaje(''), DURACION_MENSAJE_MS)
  }

  const acciones: Partial<Record<BotonId, () => void>> = {
    close: intentarCerrar,
    minimize: () => void runCommand('toggleZen'),
    fullscreen: () => void runCommand('toggleFullscreen'),
  }

  return (
    <div className="flex min-w-0 flex-1 basis-0 items-center gap-3">
      <div role="group" aria-label={ui.windowLabel} className="group flex shrink-0 gap-2">
        {ORDEN.map((id) => {
          const accion = acciones[id]
          const etiqueta =
            id === 'fullscreen' && pantallaCompleta
              ? ui.exitFullscreen
              : id === 'minimize' && zen
                ? ui.restore
                : ui[id]
          return (
            <button
              key={id}
              type="button"
              aria-label={etiqueta}
              title={etiqueta}
              aria-disabled={accion ? undefined : true}
              aria-pressed={
                id === 'fullscreen'
                  ? pantallaCompleta
                  : id === 'minimize'
                    ? zen
                    : undefined
              }
              ref={id === 'minimize' ? minimizar : undefined}
              onClick={accion}
              style={{ backgroundColor: COLORES[id] }}
              className="relative grid size-3 place-items-center rounded-full text-black/60 before:absolute before:-inset-1 before:content-['']"
            >
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                aria-hidden="true"
                className="size-3 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
              >
                {GLIFOS[id]}
              </svg>
            </button>
          )
        })}
      </div>
      {/* Región de estado: los lectores de pantalla anuncian el mensaje cuando aparece */}
      <p role="status" className="min-w-0 truncate text-[0.6875rem] text-fg-muted">
        {mensaje}
      </p>
    </div>
  )
}
