import { CV_FILE, filesInFolder, FOLDERS } from '@/content/files'
import type { ComandoTerminal, LineaSalida } from '../types'

export const ls: ComandoTerminal = {
  nombre: 'ls',
  alias: ['dir'],
  ejecutar: () => {
    const salida: LineaSalida[] = []
    for (const carpeta of FOLDERS) {
      salida.push({ texto: `${carpeta}/`, tono: 'exito' })
      for (const archivo of filesInFolder(carpeta))
        salida.push({ texto: `  ${archivo.nombre}` })
    }
    for (const archivo of filesInFolder(null)) salida.push({ texto: archivo.nombre })
    salida.push({ texto: CV_FILE.nombre, href: CV_FILE.url })
    return { salida }
  },
}
