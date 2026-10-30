import { useCallback, useEffect, useRef, type FocusEvent, type RefObject } from 'react'
import { useUi } from '@/content'
import { useDismiss } from '@/hooks/useDismiss'
import { COMMAND_IDS, COMMANDS, runCommand } from '@/lib/commands/definitions'
import { commandView } from '@/lib/commands/view'
import { isMac } from '@/lib/platform'
import { useOverlayStore } from '@/store/overlays'
import { useThemeStore } from '@/store/theme'
import { THEMES } from '@/themes'
import { ShortcutsList } from './ShortcutsDialog'
import { ThemeSwatch } from './ThemeSwatch'

const RAPIDAS = COMMAND_IDS.filter((id) => COMMANDS[id].rapida)

interface SettingsPopoverProps {
  alCerrar: () => void // devuelve el foco al engranaje
  // Elemento que contiene el engranaje y el panel: pulsar el engranaje no cuenta como «fuera»
  ancla: RefObject<HTMLElement | null>
}

// Panel no modal junto al engranaje: temas, acciones rápidas y atajos
export function SettingsPopover({ alCerrar, ancla }: SettingsPopoverProps) {
  const ui = useUi()
  const { themeId, setTheme } = useThemeStore()
  const hide = useOverlayStore((estado) => estado.hide)
  const panel = useRef<HTMLDivElement>(null)
  const mac = isMac()

  const cerrar = useCallback(() => {
    hide()
    alCerrar()
  }, [hide, alCerrar])
  useDismiss(ancla, true, cerrar)

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('button')?.focus()
  }, [])

  // Si el foco sale del panel (Tab hacia fuera), se cierra
  const alPerderFoco = (evento: FocusEvent<HTMLDivElement>) => {
    const destino = evento.relatedTarget as Node | null
    // El foco que pasa al engranaje no cuenta como salir: el clic ya se ocupa de cerrar
    if (destino && !ancla.current?.contains(destino)) hide()
  }

  const ejecutar = (id: (typeof RAPIDAS)[number]) => {
    hide()
    alCerrar()
    void runCommand(id)
  }

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={ui.settings.title}
      onBlur={alPerderFoco}
      className="absolute bottom-0 left-full z-40 ml-1 flex max-h-[80vh] w-80 flex-col overflow-y-auto rounded-md border border-line bg-sidebar text-fg shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <h2 className="text-xs font-semibold tracking-wider text-fg-muted uppercase">
          {ui.settings.title}
        </h2>
        <button
          type="button"
          onClick={cerrar}
          className="rounded px-2 py-0.5 text-[0.8125rem] hover:bg-hover"
        >
          {ui.settings.close}
        </button>
      </div>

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
    </div>
  )
}
