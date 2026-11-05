import { create } from 'zustand'

export type OverlayId = 'palette' | 'shortcuts' | 'about' | 'settings' | 'sourceControl'

interface OverlayState {
  open: OverlayId | null
  show: (id: OverlayId) => void
  hide: () => void
  toggle: (id: OverlayId) => void
}

// Solo hay un panel superpuesto a la vez: abrir uno cierra el que hubiera
export const useOverlayStore = create<OverlayState>((set, get) => ({
  open: null,
  show: (id) => set({ open: id }),
  hide: () => set({ open: null }),
  toggle: (id) => set({ open: get().open === id ? null : id }),
}))
