import { useMemo, type RefObject } from 'react'
import { GITHUB_REPO, GITHUB_USER } from '@/config'
import { useUi } from '@/content'
import { useRepoActivity } from '@/hooks/useRepoActivity'
import { parseRepo, repoUrl } from '@/lib/github/repo'
import { formatFullDate, formatRelative } from '@/lib/relativeTime'
import { AnchoredPopover } from './AnchoredPopover'
import { Icon } from './Icon'
import { SmartLink } from './SmartLink'

interface SourceControlPopoverProps {
  alCerrar: () => void
  ancla: RefObject<HTMLElement | null>
}

// Panel de «Source control»: rama, último commit y commits recientes del repositorio, con datos
// reales de la API pública de GitHub y una instantánea de respaldo si algo falla
export function SourceControlPopover({ alCerrar, ancla }: SourceControlPopoverProps) {
  const ui = useUi().sourceControl
  const { estado, reintentar } = useRepoActivity()
  const repo = useMemo(() => parseRepo(GITHUB_REPO), [])
  const enlace = repo ? repoUrl(repo) : `https://github.com/${GITHUB_USER}`

  return (
    <AnchoredPopover
      titulo={ui.title}
      etiquetaCerrar={ui.close}
      ancla={ancla}
      alCerrar={alCerrar}
      alineacion="arriba"
    >
      <div className="flex flex-col gap-3 px-4 py-3 text-[0.8125rem]">
        {estado.fase === 'cargando' ? (
          <p role="status" className="text-fg-muted">
            {ui.loading}
          </p>
        ) : (
          <>
            {estado.resultado.estado === 'respaldo' && (
              <div role="status" className="rounded border border-line bg-bg p-3">
                <p className="text-fg">{ui.failures[estado.resultado.causa]}</p>
                {estado.resultado.causa !== 'no-configurado' && (
                  <button
                    type="button"
                    onClick={reintentar}
                    className="mt-2 rounded border border-line px-3 py-1 hover:border-accent hover:bg-hover"
                  >
                    {ui.retry}
                  </button>
                )}
              </div>
            )}

            <dl className="flex flex-col gap-3">
              <div>
                <dt className="text-xs text-fg-muted">{ui.branch}</dt>
                <dd className="flex items-center gap-1.5 font-semibold">
                  <Icon name="branch" className="size-4" />
                  {estado.resultado.datos.rama}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-muted">{ui.lastCommit}</dt>
                <dd>
                  <span className="block break-words text-fg">
                    {estado.resultado.datos.ultimoCommit.mensaje}
                  </span>
                  <time
                    dateTime={estado.resultado.datos.ultimoCommit.fecha}
                    title={formatFullDate(estado.resultado.datos.ultimoCommit.fecha)}
                    className="text-xs text-fg-muted"
                  >
                    {formatRelative(
                      estado.resultado.datos.ultimoCommit.fecha,
                      new Date(),
                      ui.justNow,
                    )}
                  </time>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-muted">{ui.recentCommits}</dt>
                <dd>
                  {ui.recentValue(
                    estado.resultado.datos.commitsRecientes,
                    estado.resultado.datos.limitado,
                  )}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-fg-muted">
              {estado.resultado.estado === 'respaldo'
                ? ui.origin.fallback(
                    formatFullDate(estado.resultado.datos.ultimoCommit.fecha),
                  )
                : estado.resultado.origen === 'cache'
                  ? ui.origin.cache
                  : ui.origin.github}
            </p>
          </>
        )}

        <SmartLink
          href={enlace}
          externo
          className="inline-flex w-fit items-center gap-1.5 rounded bg-accent px-3 py-1.5 font-semibold text-bg hover:opacity-90"
        >
          {ui.viewOnGithub}
          <Icon name="external" className="size-3.5" />
        </SmartLink>
      </div>
    </AnchoredPopover>
  )
}
