import type { ComandoTerminal } from '../types'

export const clear: ComandoTerminal = {
  nombre: 'clear',
  alias: ['cls'],
  ejecutar: () => ({ salida: [], limpiar: true }),
}
