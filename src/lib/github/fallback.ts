import type { RepoActivity } from './types'

// Instantánea del repositorio que se muestra cuando la API de GitHub no responde, se agota el
// límite de peticiones o el repositorio no está configurado. Se indica siempre como «de respaldo».
export const FALLBACK_ACTIVITY: RepoActivity = {
  rama: 'main',
  ultimoCommit: {
    mensaje: 'docs: cerrar fase 6 en PROGRESS.md',
    fecha: '2026-11-02T07:47:50Z',
    autor: 'Iker Santos',
    url: null,
  },
  commitsRecientes: 100,
  limitado: true,
}
