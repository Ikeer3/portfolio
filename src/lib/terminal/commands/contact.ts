import type { ComandoTerminal } from '../types'

export const contact: ComandoTerminal = {
  nombre: 'contact',
  alias: ['contacto'],
  ejecutar: ({ contenido }) => ({
    salida: contenido.links.map((enlace) => ({
      texto: `${enlace.etiqueta}: ${enlace.valor}`,
      href: enlace.url,
    })),
  }),
}
