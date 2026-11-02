import { create } from 'zustand'
import type { FileId } from '@/content/files'

// Destino al que llevar al usuario tras elegir un resultado
export interface SearchTarget {
  fileId: FileId
  ancla: string
  // Cambia en cada elección: permite volver al mismo sitio aunque la pestaña ya estuviera abierta
  nonce: number
}

interface SearchState {
  consulta: string
  objetivo: SearchTarget | null
  // Sube cada vez que algo (por ejemplo, el menú Editar) pide llevar el foco al campo de búsqueda
  focoNonce: number
  setConsulta: (consulta: string) => void
  limpiar: () => void
  ir: (fileId: FileId, ancla: string) => void
  consumirObjetivo: () => void
  pedirFoco: () => void
}

let contador = 0

// La búsqueda se conserva mientras dure la sesión: al cambiar de vista y volver sigue ahí
export const useSearchStore = create<SearchState>((set) => ({
  consulta: '',
  objetivo: null,
  focoNonce: 0,
  setConsulta: (consulta) => set({ consulta }),
  limpiar: () => set({ consulta: '' }),
  ir: (fileId, ancla) => set({ objetivo: { fileId, ancla, nonce: ++contador } }),
  consumirObjetivo: () => set({ objetivo: null }),
  pedirFoco: () => set((estado) => ({ focoNonce: estado.focoNonce + 1 })),
}))
