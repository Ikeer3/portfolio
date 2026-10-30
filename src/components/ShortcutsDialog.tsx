import { useUi } from '@/content'
import { isMac } from '@/lib/platform'
import { COMMAND_IDS, COMMANDS } from '@/lib/commands/definitions'
import { formatShortcut, SHORTCUTS, type ShortcutId } from '@/lib/shortcuts/definitions'
import { useOverlayStore } from '@/store/overlays'
import { Overlay } from './Overlay'

// ¿Funciona ya el comando que usa este atajo? (terminal y asistente llegan en fases posteriores)
function estaDisponible(id: ShortcutId): boolean {
  const comando = COMMAND_IDS.map((c) => COMMANDS[c]).find(
    (candidato) => candidato.atajo === id,
  )
  return comando ? comando.disponible : true
}

export function ShortcutsList() {
  const ui = useUi().shortcutsDialog
  const mac = isMac()
  return (
    <dl className="flex flex-col divide-y divide-line">
      {SHORTCUTS.map((atajo) => (
        <div key={atajo.id} className="flex items-center justify-between gap-4 py-2">
          <dt className="text-[0.8125rem]">
            {ui.names[atajo.id]}
            {atajo.id === 'terminal' && (
              <span className="block text-xs text-fg-muted">{ui.terminalKeyNote}</span>
            )}
            {!estaDisponible(atajo.id) && (
              <span className="block text-xs text-fg-muted">{ui.soon}</span>
            )}
          </dt>
          <dd>
            <kbd className="rounded border border-line bg-bg px-2 py-1 font-mono text-xs">
              {formatShortcut(atajo, mac)}
            </kbd>
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function ShortcutsDialog() {
  const ui = useUi().shortcutsDialog
  const hide = useOverlayStore((estado) => estado.hide)
  return (
    <Overlay titulo={ui.title} alCerrar={hide}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="font-display text-title">{ui.title}</h2>
        <button
          type="button"
          onClick={hide}
          className="rounded border border-line px-3 py-1.5 text-[0.8125rem] hover:bg-hover"
        >
          {ui.close}
        </button>
      </div>
      <div className="overflow-y-auto px-5 py-3">
        <p className="pb-2 text-xs text-fg-muted">{ui.description}</p>
        <ShortcutsList />
      </div>
    </Overlay>
  )
}
