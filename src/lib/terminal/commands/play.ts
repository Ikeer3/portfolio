import type { ComandoTerminal } from '../types'

const JUEGOS = ['snake']

export const play: ComandoTerminal = {
  nombre: 'play',
  alias: ['jugar'],
  argumentos: () => JUEGOS,
  ejecutar: ({ args, ui }) => {
    const textos = ui.terminal.play
    const [juego] = args
    if (juego === undefined) return { salida: [{ texto: textos.usage, tono: 'tenue' }] }
    if (!JUEGOS.includes(juego.toLowerCase())) {
      return {
        salida: [
          { texto: textos.unknownGame(juego), tono: 'error' },
          { texto: textos.usage, tono: 'tenue' },
        ],
      }
    }
    // El Snake llega en la fase 10: hasta entonces se avisa con humor
    return { salida: [{ texto: textos.soon }] }
  },
}
