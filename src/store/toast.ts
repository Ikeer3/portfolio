import { create } from 'zustand'

interface ToastState {
  message: string | null
  show: (mensaje: string) => void
  clear: () => void
}

let temporizador: ReturnType<typeof setTimeout> | undefined

// Aviso breve y no intrusivo (por ejemplo, «Correo copiado»). Desaparece solo.
export const useToastStore = create<ToastState>((set) => ({
  message: null,
  show: (mensaje) => {
    clearTimeout(temporizador)
    set({ message: mensaje })
    temporizador = setTimeout(() => set({ message: null }), 2800)
  },
  clear: () => {
    clearTimeout(temporizador)
    set({ message: null })
  },
}))
