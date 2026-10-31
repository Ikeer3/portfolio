import { useEffect } from 'react'
import { useOverlayStore } from '@/store/overlays'
import { useViewStore } from '@/store/view'

// Esc sale del modo zen, salvo que lo haya gestionado ya otro elemento (un panel abierto,
// por ejemplo, que usa Esc para cerrarse primero).
export function useZenEscape(): void {
  useEffect(() => {
    const alPulsar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape' || evento.defaultPrevented) return
      if (useOverlayStore.getState().open !== null) return
      if (!useViewStore.getState().zen) return
      useViewStore.getState().setZen(false)
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [])
}
