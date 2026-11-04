export interface RepoRef {
  usuario: string
  repo: string
}

const FORMATO = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})$/

// «usuario/repositorio» -> {usuario, repo}. Cualquier otra cosa (vacío, sin barra, con espacios o
// caracteres raros) cuenta como «repositorio no configurado»: no se llama a la API.
export function parseRepo(valor: string | undefined | null): RepoRef | null {
  const coincidencia = FORMATO.exec((valor ?? '').trim())
  if (!coincidencia) return null
  const [, usuario, repo] = coincidencia
  return usuario && repo ? { usuario, repo } : null
}

export const repoUrl = ({ usuario, repo }: RepoRef) =>
  `https://github.com/${usuario}/${repo}`
