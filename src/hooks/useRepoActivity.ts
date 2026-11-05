import { useCallback, useEffect, useRef, useState } from 'react'
import { GITHUB_REPO } from '@/config'
import { loadRepoActivity } from '@/lib/github/activity'
import type { ResultadoActividad } from '@/lib/github/types'

export type EstadoActividad =
  { fase: 'cargando' } | { fase: 'listo'; resultado: ResultadoActividad }

// Carga la actividad del repositorio al montarse (es decir, al abrir el panel, no al arrancar la
// aplicación, para gastar las pocas peticiones sin autenticar que permite GitHub) y permite reintentar
export function useRepoActivity(repo: string = GITHUB_REPO): {
  estado: EstadoActividad
  reintentar: () => void
} {
  const [estado, setEstado] = useState<EstadoActividad>({ fase: 'cargando' })
  const vivo = useRef(true)

  const cargar = useCallback(
    (forzar: boolean) => {
      setEstado({ fase: 'cargando' })
      void loadRepoActivity(repo, { forzar }).then((resultado) => {
        if (vivo.current) setEstado({ fase: 'listo', resultado })
      })
    },
    [repo],
  )

  useEffect(() => {
    vivo.current = true
    cargar(false)
    return () => {
      vivo.current = false
    }
  }, [cargar])

  return { estado, reintentar: () => cargar(true) }
}
