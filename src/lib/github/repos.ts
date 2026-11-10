import type { Project } from '@/content'
import { parseRepo } from './repo'

export interface OpcionRepo {
  valor: string // «usuario/repositorio»
  etiqueta: string // nombre del repositorio, que es lo que se muestra
}

const ENLACE_GITHUB = /^https:\/\/github\.com\/([^/?#]+\/[^/?#]+)\/?$/

// Repositorios entre los que se puede elegir: el del portfolio primero y, después, los de los
// proyectos con enlace a GitHub. Salen de los mismos datos que las tarjetas de Proyectos, así que
// añadir un proyecto nuevo con su repositorio lo añade aquí sin tocar nada más.
export function getRepoOptions(
  principal: string,
  proyectos: readonly Project[],
): OpcionRepo[] {
  const candidatos = [
    principal,
    ...proyectos.flatMap((proyecto) =>
      proyecto.enlaces
        .filter((enlace) => enlace.tipo === 'repo')
        .map((enlace) => ENLACE_GITHUB.exec(enlace.url)?.[1] ?? ''),
    ),
  ]
  const vistos = new Set<string>()
  const opciones: OpcionRepo[] = []
  for (const candidato of candidatos) {
    const repo = parseRepo(candidato)
    if (!repo) continue
    const valor = `${repo.usuario}/${repo.repo}`
    if (vistos.has(valor)) continue
    vistos.add(valor)
    opciones.push({ valor, etiqueta: repo.repo })
  }
  return opciones
}
