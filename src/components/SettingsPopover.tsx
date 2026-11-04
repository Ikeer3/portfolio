import type { RefObject } from 'react'
import { useUi } from '@/content'
import { COMMAND_IDS, COMMANDS, runCommand } from '@/lib/commands/definitions'
import { commandView } from '@/lib/commands/view'
import { isMac } from '@/lib/platform'
import { useOverlayStore } from '@/store/overlays'
import { useThemeStore } from '@/store/theme'
import { THEMES } from '@/themes'
import { AnchoredPopover } from './AnchoredPopover'
import { ShortcutsList } from './ShortcutsDialog'
import { ThemeSwatch } from './ThemeSwatch'

const RAPIDAS = COMMAND_IDS.filter((id) => COMMANDS[id].rapida)

interface SettingsPopoverProps {
  alCerrar: () => void // devuelve el foco al engranaje
  ancla: RefObject<HTMLElement | null>
}

// Panel no modal junto al engranaje: temas, acciones rápidas y atajos
export function SettingsPopover({ alCerrar, ancla }: SettingsPopoverProps) {
  const ui = useUi()
  const { themeId, setTheme } = useThemeStore()
  const hide = useOverlayStore((estado) => estado.hide)
  const mac = isMac()

  const ejecutar = (id: (typeof RAPIDAS)[number]) => {
    hide()
    alCerrar()
    void runCommand(id)
  }

  return (
    <AnchoredPopover
      titulo={ui.settings.title}
      etiquetaCerrar={ui.settings.close}
      ancla={ancla}
      alCerrar={alCerrar}
      alineacion="abajo"
    >
      <section aria-labelledby="ajustes-temas" className="border-b border-line px-4 py-3">
        <h3 id="ajustes-temas" className="mb-2 text-xs font-semibold text-fg-muted">
          {ui.settings.themes}
        </h3>
        <div role="group" aria-labelledby="ajustes-temas" className="flex flex-col gap-1">
          {THEMES.map((tema) => (
            <button
              key={tema.id}
              type="button"
              aria-pressed={tema.id === themeId}
              onClick={() => setTheme(tema.id)}
              className="flex items-center gap-3 rounded px-2 py-1.5 text-left text-[0.8125rem] hover:bg-hover aria-pressed:bg-selection aria-pressed:shadow-[inset_2px_0_0_var(--accent)]"
            >
              <ThemeSwatch tema={tema} />
              <span className="flex-1 font-semibold">{tema.nombre}</span>
              {tema.id === themeId && (
                <span aria-hidden="true" className="text-accent">
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="ajustes-acciones"
        className="border-b border-line px-4 py-3"
      >
        <h3 id="ajustes-acciones" className="mb-2 text-xs font-semibold text-fg-muted">
          {ui.settings.quickActions}
        </h3>
        <ul className="flex flex-col">
          {RAPIDAS.map((id) => {
            const vista = commandView(id, ui, mac)
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => ejecutar(id)}
                  className="flex w-full items-center justify-between gap-3 rounded px-2 py-1.5 text-left text-[0.8125rem] hover:bg-hover"
                >
                  <span>{vista.etiqueta}</span>
                  {vista.tecla && (
                    <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-xs text-fg-muted">
                      {vista.tecla}
                    </kbd>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="ajustes-atajos" className="px-4 py-3">
        <h3 id="ajustes-atajos" className="mb-1 text-xs font-semibold text-fg-muted">
          {ui.settings.shortcuts}
        </h3>
        <ShortcutsList />
      </section>
    </AnchoredPopover>
  )
}
