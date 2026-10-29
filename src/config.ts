// Constantes de configuración del proyecto
export const PROJECT_NAME = 'iker-santos'
export const DEFAULT_BRANCH = 'main'
export const GITHUB_USER = 'Ikeer3'

// Repositorio del portfolio en GitHub (usuario/repositorio); configurable con VITE_GITHUB_REPO
export const GITHUB_REPO: string =
  import.meta.env['VITE_GITHUB_REPO'] ?? 'Ikeer3/portfolio'
