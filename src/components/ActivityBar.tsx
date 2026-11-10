import { useUi } from '@/content'
import { CV_FILE } from '@/content/files'
import { useRef } from 'react'
import { useOverlayStore } from '@/store/overlays'
import { useWorkspaceStore } from '@/store/workspace'
import { Icon, type IconName } from './Icon'
import { SettingsPopover } from './SettingsPopover'
import { SourceControlPopover } from './SourceControlPopover'

const BASE =
  'relative grid size-12 place-items-center text-on-activity opacity-80 hover:opacity-100'
const ACTIVO =
  'aria-pressed:opacity-100 aria-pressed:shadow-[inset_2px_0_0_var(--accent)]'
// Los paneles flotantes (Source control y Ajustes) marcan su icono con la misma línea de acento
const ACTIVO_FLOTANTE =
  'aria-expanded:opacity-100 aria-expanded:shadow-[inset_2px_0_0_var(--accent)]'

interface ItemInactivo {
  etiqueta: string
  icono: IconName
}

export function ActivityBar() {
  const ui = useUi().activityBar
  const soon = useUi().soon
  const { sidebarVisible, sidebarView, showSidebarView } = useWorkspaceStore()
  const ajustesAbiertos = useOverlayStore((estado) => estado.open === 'settings')
  const toggleOverlay = useOverlayStore((estado) => estado.toggle)
  const engranaje = useRef<HTMLButtonElement>(null)
  const contenedorAjustes = useRef<HTMLLIElement>(null)
  const controlAbierto = useOverlayStore((estado) => estado.open === 'sourceControl')
  const botonControl = useRef<HTMLButtonElement>(null)
  // Mientras hay un panel flotante abierto, la línea de acento pasa a su icono
  const flotanteAbierto = ajustesAbiertos || controlAbierto
  const contenedorControl = useRef<HTMLLIElement>(null)

  // Elementos cuya función llega en fases posteriores
  const noDisponible = ({ etiqueta, icono }: ItemInactivo) => (
    <li key={etiqueta}>
      <button
        type="button"
        aria-disabled="true"
        aria-label={etiqueta}
        title={soon}
        className={BASE}
      >
        <Icon name={icono} className="size-6" />
      </button>
    </li>
  )

  return (
    <nav
      aria-label={ui.label}
      className="flex w-12 shrink-0 flex-col justify-between bg-activity"
    >
      <ul>
        <li>
          <button
            type="button"
            aria-label={ui.explorer}
            title={ui.explorer}
            aria-pressed={
              sidebarVisible && sidebarView === 'explorer' && !flotanteAbierto
            }
            onClick={() => showSidebarView('explorer')}
            className={`${BASE} ${ACTIVO}`}
          >
            <Icon name="files" className="size-6" />
          </button>
        </li>
        <li>
          <button
            type="button"
            aria-label={ui.search}
            title={ui.search}
            aria-pressed={sidebarVisible && sidebarView === 'search' && !flotanteAbierto}
            onClick={() => showSidebarView('search')}
            className={`${BASE} ${ACTIVO}`}
          >
            <Icon name="search" className="size-6" />
          </button>
        </li>
        <li ref={contenedorControl} className="relative">
          <button
            ref={botonControl}
            type="button"
            aria-label={ui.sourceControl}
            title={ui.sourceControl}
            aria-haspopup="dialog"
            aria-expanded={controlAbierto}
            onClick={() => toggleOverlay('sourceControl')}
            className={`${BASE} ${ACTIVO_FLOTANTE}`}
          >
            <Icon name="branch" className="size-6" />
          </button>
          {controlAbierto && (
            <SourceControlPopover
              ancla={contenedorControl}
              alCerrar={() => botonControl.current?.focus()}
            />
          )}
        </li>
        <li>
          <a
            href={CV_FILE.url}
            download
            aria-label={ui.downloadCv}
            title={ui.downloadCv}
            className={BASE}
          >
            <Icon name="download" className="size-6" />
          </a>
        </li>
        {noDisponible({ etiqueta: ui.assistant, icono: 'sparkle' })}
      </ul>
      <ul>
        <li ref={contenedorAjustes} className="relative">
          <button
            ref={engranaje}
            type="button"
            aria-label={ui.settings}
            title={ui.settings}
            aria-haspopup="dialog"
            aria-expanded={ajustesAbiertos}
            onClick={() => toggleOverlay('settings')}
            className={`${BASE} ${ACTIVO_FLOTANTE}`}
          >
            <Icon name="sliders" className="size-6" />
          </button>
          {ajustesAbiertos && (
            <SettingsPopover
              ancla={contenedorAjustes}
              alCerrar={() => engranaje.current?.focus()}
            />
          )}
        </li>
      </ul>
    </nav>
  )
}
