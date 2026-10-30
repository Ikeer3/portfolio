import { useUi } from '@/content'
import { GITHUB_REPO } from '@/config'
import { useContent } from '@/content'
import { useOverlayStore } from '@/store/overlays'
import { Icon } from './Icon'
import { Overlay } from './Overlay'
import { SmartLink } from './SmartLink'

export function AboutDialog() {
  const ui = useUi().aboutDialog
  const { profile } = useContent()
  const hide = useOverlayStore((estado) => estado.hide)
  return (
    <Overlay titulo={ui.title} alCerrar={hide} ancho="max-w-md">
      <div className="flex flex-col gap-4 p-6">
        <h2 className="font-display text-title">
          {profile.nombre} <span className="text-surname">{profile.apellido}</span>
        </h2>
        <p className="text-fg">{ui.text}</p>
        <p className="text-xs text-fg-muted">{ui.location}</p>
        <div className="flex flex-wrap gap-3">
          <SmartLink
            href={`https://github.com/${GITHUB_REPO}`}
            externo
            className="inline-flex items-center gap-1.5 rounded border border-line px-3 py-1.5 text-[0.8125rem] hover:border-accent hover:bg-hover"
          >
            {ui.repository}
            <Icon name="external" className="size-3.5" />
          </SmartLink>
          <button
            type="button"
            onClick={hide}
            className="rounded bg-accent px-4 py-1.5 text-[0.8125rem] font-semibold text-bg hover:opacity-90"
          >
            {ui.close}
          </button>
        </div>
      </div>
    </Overlay>
  )
}
