// Atajos de teclado del portfolio. Solo se incluyen los que el navegador permite sobrescribir:
// no se usan F11 ni Ctrl+Shift+C (herramientas de desarrollo), que no se pueden interceptar.
export type ShortcutId =
  | 'palette'
  | 'sidebar'
  | 'terminal'
  | 'assistant'
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomReset'
  | 'close'
  | 'history'

export interface ShortcutDef {
  id: ShortcutId
  mod: boolean // Ctrl (Cmd en Mac) + la tecla
  key?: string // letra, comparada sin distinguir mayúsculas (respeta la distribución del teclado)
  teclas?: readonly string[] // varias teclas equivalentes (por ejemplo + y =, que comparten tecla en un teclado inglés)
  ignorarMayus?: boolean // true = Mayús no impide el atajo (para + y -, que en algunos teclados la exigen)
  code?: string // código físico de la tecla; se usa para el acento grave (tecla muerta en español)
  display: string // cómo se escribe la tecla en pantalla
  global: boolean // true = se escucha en toda la página; false = lo gestiona un componente
}

export const SHORTCUTS: readonly ShortcutDef[] = [
  { id: 'palette', mod: true, key: 'p', display: 'P', global: true },
  { id: 'sidebar', mod: true, key: 'b', display: 'B', global: true },
  // event.code y no event.key: en teclados en español el acento grave es una tecla muerta
  { id: 'terminal', mod: true, code: 'Backquote', display: '`', global: true },
  { id: 'assistant', mod: true, key: 'k', display: 'K', global: true },
  // Zoom: se interceptan solo mientras el zoom propio pueda moverse; en los límites actúa el
  // zoom del navegador, para no quitar a nadie la ampliación que necesite por accesibilidad
  {
    id: 'zoomIn',
    mod: true,
    teclas: ['+', '='],
    ignorarMayus: true,
    display: '+',
    global: true,
  },
  {
    id: 'zoomOut',
    mod: true,
    teclas: ['-', '_'],
    ignorarMayus: true,
    display: '-',
    global: true,
  },
  { id: 'zoomReset', mod: true, teclas: ['0'], display: '0', global: true },
  { id: 'close', mod: false, key: 'escape', display: 'Esc', global: false },
  { id: 'history', mod: false, display: '↑ / ↓', global: false },
]

export function getShortcut(id: ShortcutId): ShortcutDef {
  return SHORTCUTS.find((atajo) => atajo.id === id) as ShortcutDef
}

type EventoTeclado = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
>

// ¿La pulsación corresponde a este atajo? Exige exactamente el modificador principal
// (Cmd en Mac, Ctrl en el resto) y ningún otro, para no pisar Ctrl+Shift+P y similares.
export function matchesShortcut(
  evento: EventoTeclado,
  atajo: ShortcutDef,
  mac: boolean,
): boolean {
  if (!atajo.key && !atajo.code && !atajo.teclas) return false
  const principal = mac ? evento.metaKey : evento.ctrlKey
  const otro = mac ? evento.ctrlKey : evento.metaKey
  if (principal !== atajo.mod || otro || evento.altKey) return false
  if (evento.shiftKey && !atajo.ignorarMayus) return false
  if (atajo.code) return evento.code === atajo.code
  if (atajo.teclas) return atajo.teclas.includes(evento.key)
  return evento.key.toLowerCase() === atajo.key
}

// "Ctrl+P" o "⌘P"
export function formatShortcut(atajo: ShortcutDef, mac: boolean): string {
  if (!atajo.mod) return atajo.display
  return mac ? `⌘${atajo.display}` : `Ctrl+${atajo.display}`
}
