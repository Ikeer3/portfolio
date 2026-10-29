import type { UiStrings } from '@/content'
import { formatShortcut, getShortcut } from '../shortcuts/definitions'
import { COMMANDS, type CommandId } from './definitions'

// Cómo se presenta un comando en un menú, en la paleta o en los ajustes
export interface CommandView {
  id: CommandId
  etiqueta: string
  tecla: string | null // "Ctrl+P", "⌘P" o una referencia como "F11"
  disponible: boolean
  habilitado: boolean
}

export function commandView(id: CommandId, ui: UiStrings, mac: boolean): CommandView {
  const comando = COMMANDS[id]
  return {
    id,
    etiqueta: ui.commands[id],
    tecla: comando.atajo
      ? formatShortcut(getShortcut(comando.atajo), mac)
      : (comando.referencia ?? null),
    disponible: comando.disponible,
    habilitado: comando.habilitado?.() ?? true,
  }
}
