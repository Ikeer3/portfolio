import { useUi } from '@/content'
import { useToastStore } from '@/store/toast'

// Aviso breve y no intrusivo. La región de estado existe siempre para que los lectores de
// pantalla anuncien el mensaje cuando aparece.
export function Toast() {
  const mensaje = useToastStore((estado) => estado.message)
  const ui = useUi().toasts
  return (
    <div
      role="status"
      aria-label={ui.regionLabel}
      aria-live="polite"
      className="pointer-events-none fixed bottom-9 left-1/2 z-50 -translate-x-1/2"
    >
      {mensaje && (
        <p className="rounded-md border border-line bg-sidebar px-4 py-2 text-[0.8125rem] text-fg shadow-xl">
          {mensaje}
        </p>
      )}
    </div>
  )
}
