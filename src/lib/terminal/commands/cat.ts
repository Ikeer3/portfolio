import { formatComment } from '@/lib/comments'
import { buildSearchIndex } from '@/lib/search'
import { nombresDeArchivo, resolveFile } from '../files'
import type { ComandoTerminal, LineaSalida } from '../types'

// Muestra el contenido de un archivo como texto, a partir de los mismos fragmentos que usa la búsqueda
export const cat: ComandoTerminal = {
  nombre: 'cat',
  argumentos: nombresDeArchivo,
  ejecutar: ({ args, ui, contenido }) => {
    const textos = ui.terminal.cat
    const [valor] = args
    if (valor === undefined) return { salida: [{ texto: textos.usage, tono: 'tenue' }] }
    const archivo = resolveFile(valor)
    if (!archivo) {
      return {
        salida: [
          { texto: textos.unknown(valor), tono: 'error' },
          { texto: textos.usage, tono: 'tenue' },
        ],
      }
    }

    const salida: LineaSalida[] = [
      {
        texto: formatComment(archivo.comentario, ui.fileComments[archivo.id]),
        tono: 'exito',
      },
    ]
    let seccion: string | null = null
    const vistos = new Set<string>()
    for (const entrada of buildSearchIndex(contenido, ui).filter(
      (e) => e.fileId === archivo.id,
    )) {
      if (vistos.has(entrada.texto)) continue
      vistos.add(entrada.texto)
      if (entrada.seccion && entrada.seccion !== seccion) {
        salida.push({ texto: '' }, { texto: `# ${entrada.seccion}`, tono: 'tenue' })
      }
      seccion = entrada.seccion
      salida.push({ texto: entrada.texto })
    }
    return { salida }
  },
}
