import type { ComandoTerminal } from '../types'

export const skills: ComandoTerminal = {
  nombre: 'skills',
  alias: ['habilidades'],
  ejecutar: ({ contenido }) => {
    const { skills: datos } = contenido
    const categorias = [...datos.principales, ...datos.complementarias]
    return {
      salida: categorias.map((categoria) => ({
        texto: `${categoria.titulo}: ${categoria.habilidades
          .map((h) => `${h.nombre} (${datos.niveles[h.nivel].toLowerCase()})`)
          .join(', ')}`,
      })),
    }
  },
}
