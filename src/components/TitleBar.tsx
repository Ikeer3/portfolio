import { useUi } from '@/content'
import { PROJECT_NAME } from '@/config'
import { formatShortcut, getShortcut } from '@/lib/shortcuts/definitions'
import { isMac } from '@/lib/platform'
import { useOverlayStore } from '@/store/overlays'
import { WindowButtons } from './WindowButtons'

// Botones de ventana (cerrar, minimizar y pantalla completa) y buscador falso (abrirá la paleta en la fase 5)
export function TitleBar() {
  const ui = useUi()
  const show = useOverlayStore((estado) => estado.show)

  return (
    <div className="flex h-9 items-center gap-3 border-b border-line bg-sidebar px-3">
      <WindowButtons />
      <button
        type="button"
        aria-label={ui.titleBar.searchLabel}
        aria-haspopup="dialog"
        onClick={() => show('palette')}
        className="flex h-6 min-w-0 max-w-md flex-[2] basis-0 items-center justify-between gap-3 rounded border border-line bg-bg px-3 text-xs text-fg-muted hover:border-accent"
      >
        <span className="truncate">{PROJECT_NAME}</span>
        <kbd className="font-mono">{formatShortcut(getShortcut('palette'), isMac())}</kbd>
      </button>
      <div aria-hidden="true" className="flex-1 basis-0 max-sm:hidden" />
    </div>
  )
}
