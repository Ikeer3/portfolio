import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { TabId } from '@/content/files'
import { useSearchStore } from '@/store/search'

export const DURACION_RESALTADO_MS = 2600

interface Resaltado {
  elemento: HTMLElement
  teniaTabindex: boolean
  temporizador: ReturnType<typeof setTimeout>
}

function quitar(resaltado: Resaltado): void {
  clearTimeout(resaltado.temporizador)
  resaltado.elemento.removeAttribute('data-resultado')
  if (!resaltado.teniaTabindex) resaltado.elemento.removeAttribute('tabindex')
}

// Cuando se elige un resultado de la búsqueda, lleva el panel hasta el elemento y lo resalta
// un momento. También le da el foco para que quien usa teclado o lector de pantalla llegue allí.
export function useScrollToTarget(
  panel: RefObject<HTMLElement | null>,
  activeId: TabId | null,
): void {
  const objetivo = useSearchStore((estado) => estado.objetivo)
  const consumir = useSearchStore((estado) => estado.consumirObjetivo)
  const reducido = useReducedMotion()
  // El resaltado vive fuera del efecto: «consumir» el destino vuelve a ejecutarlo, y su
  // limpieza no debe cancelar el temporizador que retira el resaltado.
  const actual = useRef<Resaltado | null>(null)

  useEffect(() => {
    if (!objetivo || objetivo.fileId !== activeId) return
    const elemento = panel.current?.querySelector<HTMLElement>(`[id="${objetivo.ancla}"]`)
    consumir()
    if (!elemento) return

    if (actual.current) quitar(actual.current)
    elemento.scrollIntoView?.({ block: 'center', behavior: reducido ? 'auto' : 'smooth' })
    const teniaTabindex = elemento.hasAttribute('tabindex')
    if (!teniaTabindex) elemento.setAttribute('tabindex', '-1')
    elemento.focus({ preventScroll: true })
    elemento.setAttribute('data-resultado', '')

    const resaltado: Resaltado = {
      elemento,
      teniaTabindex,
      temporizador: setTimeout(() => {
        quitar(resaltado)
        if (actual.current === resaltado) actual.current = null
      }, DURACION_RESALTADO_MS),
    }
    actual.current = resaltado
  }, [objetivo, activeId, panel, consumir, reducido])

  // Al desmontar, no deja temporizadores ni atributos sueltos
  useEffect(
    () => () => {
      if (actual.current) quitar(actual.current)
    },
    [],
  )
}
