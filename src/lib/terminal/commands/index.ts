import type { ComandoTerminal } from '../types'
import { clear } from './clear'
import { help } from './help'

// Registro de comandos. Para añadir uno: crear su módulo en esta carpeta, exportarlo aquí y
// añadir su descripción en ui.terminal.comandos (el orden de esta lista es el de «help»).
export const COMANDOS: readonly ComandoTerminal[] = [help, clear]
