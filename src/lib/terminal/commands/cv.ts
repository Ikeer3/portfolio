import { CV_FILE } from '@/content/files'
import { downloadCv } from '@/lib/cv'
import type { ComandoTerminal } from '../types'

export const cv: ComandoTerminal = {
  nombre: 'cv',
  ejecutar: ({ ui }) => {
    downloadCv()
    return {
      salida: [{ texto: ui.terminal.cv.downloading(CV_FILE.nombre), tono: 'exito' }],
    }
  },
}
