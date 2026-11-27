import type { ComandoTerminal } from '../types'
import { about } from './about'
import { clear } from './clear'
import { contact } from './contact'
import { help } from './help'
import { projects } from './projects'
import { skills } from './skills'

// Registro de comandos. Para añadir uno: crear su módulo en esta carpeta, exportarlo aquí y
// añadir su descripción en ui.terminal.comandos (el orden de esta lista es el de «help»).
export const COMANDOS: readonly ComandoTerminal[] = [
  help,
  about,
  skills,
  projects,
  contact,
  clear,
]
