import { create } from 'zustand'

export const ZOOM_MIN = 70
export const ZOOM_MAX = 150
export const ZOOM_STEP = 10

export function clampZoom(valor: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, valor))
}

// El zoom escala el tamaño de letra base de la página: todo el diseño usa rem y se agranda a la vez
function aplicarZoom(porcentaje: number): void {
  document.documentElement.style.fontSize = porcentaje === 100 ? '' : `${porcentaje}%`
}

interface ViewState {
  zoom: number
  fullscreen: boolean
  // Modo zen: oculta las barras de menús, de actividad y lateral (sin tocar su estado guardado)
  zen: boolean
  zoomIn: () => void
  zoomOut: () => void
  resetZoom: () => void
  setFullscreen: (activa: boolean) => void
  setZen: (activo: boolean) => void
  toggleZen: () => void
}

export const useViewStore = create<ViewState>((set, get) => {
  const cambiar = (zoom: number) => {
    const valor = clampZoom(zoom)
    aplicarZoom(valor)
    set({ zoom: valor })
  }
  return {
    zoom: 100,
    fullscreen: false,
    zen: false,
    zoomIn: () => cambiar(get().zoom + ZOOM_STEP),
    zoomOut: () => cambiar(get().zoom - ZOOM_STEP),
    resetZoom: () => cambiar(100),
    setFullscreen: (activa) => set({ fullscreen: activa }),
    setZen: (activo) => set({ zen: activo }),
    toggleZen: () => set({ zen: !get().zen }),
  }
})
