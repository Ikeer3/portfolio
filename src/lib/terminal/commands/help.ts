import type { ComandoTerminal } from '../types'

export const help: ComandoTerminal = {
  nombre: 'help',
  alias: ['ayuda', '?'],
  ejecutar: ({ ui, comandos }) => {
    const margen = Math.max(...comandos.map((comando) => comando.nombre.length)) + 2
    return {
      salida: [
        { texto: ui.terminal.help.title },
        { texto: '' },
        ...comandos.map((comando) => ({
          texto: `  ${comando.nombre.padEnd(margen)}${ui.terminal.comandos[comando.nombre] ?? ''}`,
        })),
        { texto: '' },
        ...ui.terminal.help.tips.map((consejo) => ({
          texto: consejo,
          tono: 'tenue' as const,
        })),
      ],
    }
  },
}
