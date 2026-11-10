import { useMemo, useState, type RefObject } from 'react'
import { GITHUB_REPO } from '@/config'
import { useContent, useUi } from '@/content'
import { useRepoActivity } from '@/hooks/useRepoActivity'
import { parseRepo, repoUrl } from '@/lib/github/repo'
import { getRepoOptions } from '@/lib/github/repos'
import { formatFullDate, formatRelative } from '@/lib/relativeTime'
import { AnchoredPopover } from './AnchoredPopover'
import { Icon } from './Icon'
import { SmartLink } from './SmartLink'

interface SourceControlPopoverProps {
  alCerrar: () => void
  ancla: RefObject<HTMLElement | null>
}

// Panel de «Source control»: rama, último commit y commits recientes del repositorio elegido,
// con datos reales de la API pública de GitHub. El del portfolio tiene además una instantánea
// de respaldo; los demás informan de que no hay datos si la consulta falla.
export function SourceControlPopover({ alCerrar, ancla }: SourceControlPopoverProps) {
  const ui = useUi().sourceControl
  const { projects } = useContent()
  const opciones = useMemo(() => getRepoOptions(GITHUB_REPO, projects), [projects])
  const [elegido, setElegido] = useState(opciones[0]?.valor ?? GITHUB_REPO)
  const { estado, reintentar } = useRepoActivity(elegido)
  const referencia = parseRepo(elegido)
  const enlace = referencia ? repoUrl(referencia) : 'https://github.com'
  const resultado = estado.fase === 'listo' ? estado.resultado : null
  const datos = resultado && resultado.estado !== 'sin-datos' ? resultado.datos : null
  const causa = resultado && resultado.estado !== 'ok' ? resultado.causa : null
  // De dónde vienen los datos que se muestran: GitHub en directo, la caché o la instantánea
  const textoOrigen =
    resultado?.estado === 'ok'
      ? resultado.origen === 'cache'
        ? ui.origin.cache
        : ui.origin.github
      : resultado?.estado === 'respaldo'
        ? ui.origin.fallback(formatFullDate(resultado.datos.ultimoCommit.fecha))
        : null

  return (
    <AnchoredPopover
      titulo={ui.title}
      etiquetaCerrar={ui.close}
      ancla={ancla}
      alCerrar={alCerrar}
      alineacion="arriba"
    >
      <div className="flex flex-col gap-3 px-4 py-3 text-[0.8125rem]">
        <div className="flex flex-col gap-1">
          <label htmlFor="selector-repositorio" className="text-xs text-fg-muted">
            {ui.repository}
          </label>
          <select
            id="selector-repositorio"
            value={elegido}
            onChange={(evento) => setElegido(evento.target.value)}
            className="rounded border border-line bg-bg px-2 py-1.5 text-fg hover:border-accent"
          >
            {opciones.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </select>
        </div>

        {estado.fase === 'cargando' && (
          <p role="status" className="text-fg-muted">
            {ui.loading}
          </p>
        )}

        {causa && (
          <div role="status" className="rounded border border-line bg-bg p-3">
            <p className="text-fg">{ui.failures[causa]}</p>
            {causa !== 'no-configurado' && (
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

        {resultado?.estado === 'sin-datos' && (
          <p className="text-fg-muted">{ui.noData}</p>
        )}

        {datos && (
          <>
            <dl className="flex flex-col gap-3">
              <div>
                <dt className="text-xs text-fg-muted">{ui.branch}</dt>
                <dd className="flex items-center gap-1.5 font-semibold">
                  <Icon name="branch" className="size-4" />
                  {datos.rama}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-muted">{ui.lastCommit}</dt>
                <dd>
                  <span className="block break-words text-fg">
                    {datos.ultimoCommit.mensaje}
                  </span>
                  <span className="text-xs text-fg-muted">
                    <time
                      dateTime={datos.ultimoCommit.fecha}
                      title={formatFullDate(datos.ultimoCommit.fecha)}
                    >
                      {formatRelative(datos.ultimoCommit.fecha, new Date(), ui.justNow)}
                    </time>
                    {datos.ultimoCommit.autor &&
                      ` · ${ui.commitBy(datos.ultimoCommit.autor)}`}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-muted">{ui.recentCommits}</dt>
                <dd>{ui.recentValue(datos.commitsRecientes, datos.limitado)}</dd>
              </div>
            </dl>

            <p className="text-xs text-fg-muted">{textoOrigen}</p>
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
