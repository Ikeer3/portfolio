import type { ComandoTerminal } from '../types'

export const about: ComandoTerminal = {
  nombre: 'about',
  alias: ['whoami'],
  ejecutar: ({ contenido }) => {
    const { profile } = contenido
    return {
      salida: [
        { texto: `${profile.nombre} ${profile.apellido}`, tono: 'exito' },
        { texto: profile.roles.join(' · '), tono: 'tenue' },
        { texto: '' },
        ...profile.presentacion.map((parrafo) => ({ texto: parrafo })),
      ],
    }
  },
}
