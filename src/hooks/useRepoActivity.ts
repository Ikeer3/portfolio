import { useCallback, useEffect, useRef, useState } from 'react'
import { GITHUB_REPO } from '@/config'
import { FALLBACK_ACTIVITY } from '@/lib/github/fallback'
import { loadRepoActivity } from '@/lib/github/activity'
import type { ResultadoActividad } from '@/lib/github/types'

export type EstadoActividad =
  { fase: 'cargando' } | { fase: 'listo'; resultado: ResultadoActividad }

// Carga la actividad del repositorio elegido. Se pide al montarse el panel y cada vez que se cambia
// de repositorio (no al arrancar la aplicación, para gastar las pocas peticiones sin autenticar
// que permite GitHub). Solo el repositorio del portfolio tiene instantánea de respaldo.
export function useRepoActivity(repo: string): {
  estado: EstadoActividad
  reintentar: () => void
} {
  const [estado, setEstado] = useState<EstadoActividad>({ fase: 'cargando' })
  const solicitud = useRef(0)

  const cargar = useCallback(
    (forzar: boolean) => {
      const numero = ++solicitud.current
      setEstado({ fase: 'cargando' })
      void loadRepoActivity(repo, {
        forzar,
        respaldo: repo === GITHUB_REPO ? FALLBACK_ACTIVITY : null,
      }).then((resultado) => {
        // Se descarta una respuesta vieja si mientras tanto se cambió de repositorio o se cerró el panel
        if (numero === solicitud.current) setEstado({ fase: 'listo', resultado })
      })
    },
    [repo],
  )

  useEffect(() => {
    cargar(false)
    const actual = solicitud
    return () => {
      actual.current += 1
    }
  }, [cargar])

  return { estado, reintentar: () => cargar(true) }
}
