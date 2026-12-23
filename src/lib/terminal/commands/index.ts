import type { ComandoTerminal } from '../types'
import { about } from './about'
import { cat } from './cat'
import { clear } from './clear'
import { contact } from './contact'
import { cv } from './cv'
import { help } from './help'
import { ls } from './ls'
import { open } from './open'
import { play } from './play'
import { projects } from './projects'
import { skills } from './skills'
import { theme } from './theme'

// Registro de comandos. Para añadir uno: crear su módulo en esta carpeta, exportarlo aquí y
// añadir su descripción en ui.terminal.comandos (el orden de esta lista es el de «help»).
export const COMANDOS: readonly ComandoTerminal[] = [
  help,
  about,
  skills,
  projects,
  contact,
  cv,
  theme,
  ls,
  open,
  cat,
  play,
  clear,
]
