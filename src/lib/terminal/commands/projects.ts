import type { ComandoTerminal, LineaSalida } from '../types'

export const projects: ComandoTerminal = {
  nombre: 'projects',
  alias: ['proyectos'],
  ejecutar: ({ contenido }) => {
    const salida: LineaSalida[] = []
    contenido.projects.forEach((proyecto, i) => {
      if (i > 0) salida.push({ texto: '' })
      salida.push({ texto: `${proyecto.titulo} (${proyecto.categoria})`, tono: 'exito' })
      salida.push({ texto: `  ${proyecto.descripcion}` })
      if (proyecto.rol) salida.push({ texto: `  ${proyecto.rol}`, tono: 'tenue' })
      for (const enlace of proyecto.enlaces) {
        salida.push({ texto: `  ${enlace.etiqueta}: ${enlace.url}`, href: enlace.url })
      }
    })
    return { salida }
  },
}
