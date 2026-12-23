import { useWorkspaceStore } from '@/store/workspace'
import { nombresDeArchivo, resolveFile } from '../files'
import type { ComandoTerminal } from '../types'

export const open: ComandoTerminal = {
  nombre: 'open',
  alias: ['abrir'],
  argumentos: nombresDeArchivo,
  ejecutar: ({ args, ui }) => {
    const textos = ui.terminal.open
    const [valor] = args
    if (valor === undefined) return { salida: [{ texto: textos.usage, tono: 'tenue' }] }
    const archivo = resolveFile(valor)
    if (!archivo) {
      return {
        salida: [
          { texto: textos.unknown(valor), tono: 'error' },
          {
            texto: `${textos.available} ${nombresDeArchivo().join(', ')}`,
            tono: 'tenue',
          },
        ],
      }
    }
    useWorkspaceStore.getState().openFile(archivo.id)
    return { salida: [{ texto: textos.opened(archivo.nombre), tono: 'exito' }] }
  },
}
