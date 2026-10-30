import { useEffect } from 'react'
import { useViewStore } from '@/store/view'

// Mantiene el estado de «pantalla completa» sincronizado con el navegador: también se puede
// salir con Esc o con F11, no solo desde nuestros comandos.
export function useFullscreenSync(): void {
  const setFullscreen = useViewStore((estado) => estado.setFullscreen)
  useEffect(() => {
    const alCambiar = () => setFullscreen(Boolean(document.fullscreenElement))
    alCambiar()
    document.addEventListener('fullscreenchange', alCambiar)
    return () => document.removeEventListener('fullscreenchange', alCambiar)
  }, [setFullscreen])
}
