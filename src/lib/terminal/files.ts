import { FILES, type PortfolioFile } from '@/content/files'
import { normalize } from '../text'

// Encuentra un archivo del portfolio por su nombre completo («about.html»), sin extensión
// («about») o por su identificador, sin distinguir mayúsculas ni tildes.
export function resolveFile(texto: string | undefined): PortfolioFile | null {
  const buscado = normalize(texto ?? '')
  if (buscado === '') return null
  return (
    FILES.find((archivo) => {
      const nombre = normalize(archivo.nombre)
      const sinExtension = nombre.slice(0, nombre.lastIndexOf('.'))
      return buscado === nombre || buscado === sinExtension || buscado === archivo.id
    }) ?? null
  )
}

export const nombresDeArchivo = (): string[] => FILES.map((archivo) => archivo.nombre)
