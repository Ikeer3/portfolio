import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { getContent, getUi, useUi } from '@/content'
import { getFile, type FileId } from '@/content/files'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { search, type Parte, type SearchHit } from '@/lib/search/engine'
import { buildSearchIndex } from '@/lib/search'
import { useSearchStore } from '@/store/search'
import { useWorkspaceStore } from '@/store/workspace'
import { FileIcon } from './FileIcon'
import { Icon } from './Icon'

// Pinta un fragmento con las coincidencias resaltadas
function Resaltado({ partes }: { partes: readonly Parte[] }) {
  return (
    <>
      {partes.map((parte, i) =>
        parte.resaltado ? (
          <mark key={i} className="rounded-sm bg-accent/25 px-px text-fg">
            {parte.texto}
          </mark>
        ) : (
          <span key={i}>{parte.texto}</span>
        ),
      )}
    </>
  )
}

// Etiqueta de texto plano de un resultado: el texto repartido entre varios elementos
// resaltados se leería fragmentado en un lector de pantalla
const unir = (partes: readonly Parte[]) => partes.map((parte) => parte.texto).join('')
function etiquetaDe(archivo: string, hit: SearchHit): string {
  const seccion = hit.entrada.seccion ? `${hit.entrada.seccion} — ` : ''
  return `${archivo}: ${seccion}${unir(hit.partes)}`
}

const RETARDO_MS = 200
const MAX_POR_ARCHIVO = 5

// Panel lateral de búsqueda: campo con retardo, resultados agrupados por archivo con el
// fragmento y la coincidencia resaltada. Elegir uno abre la pestaña y lleva hasta él.
export function SearchPanel() {
  const ui = useUi().search
  const consulta = useSearchStore((estado) => estado.consulta)
  const setConsulta = useSearchStore((estado) => estado.setConsulta)
  const limpiar = useSearchStore((estado) => estado.limpiar)
  const ir = useSearchStore((estado) => estado.ir)
  const focoNonce = useSearchStore((estado) => estado.focoNonce)
  const openFile = useWorkspaceStore((estado) => estado.openFile)
  const campo = useRef<HTMLInputElement>(null)
  const lista = useRef<HTMLDivElement>(null)
  const [expandidos, setExpandidos] = useState<ReadonlySet<FileId>>(new Set())

  // El índice se construye una vez, a partir de los datos del idioma activo
  const indice = useMemo(() => buildSearchIndex(getContent(), getUi()), [])
  const retrasada = useDebouncedValue(consulta, RETARDO_MS)
  const respuesta = useMemo(() => search(indice, retrasada), [indice, retrasada])

  // El campo recibe el foco al abrir el panel y cada vez que algo lo pide (menú Editar)
  useEffect(() => {
    campo.current?.focus()
  }, [focoNonce])

  const elegir = (hit: SearchHit) => {
    openFile(hit.entrada.fileId)
    ir(hit.entrada.fileId, hit.entrada.ancla)
  }

  const resultados = () => [
    ...(lista.current?.querySelectorAll<HTMLElement>('[data-hit]') ?? []),
  ]

  const alTeclearCampo = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === 'Escape' && consulta !== '') {
      // Esc limpia la búsqueda; con el campo ya vacío se deja pasar para otros usos de Esc
      evento.preventDefault()
      evento.stopPropagation()
      limpiar()
    } else if (evento.key === 'ArrowDown') {
      const primero = resultados()[0]
      if (primero) {
        evento.preventDefault()
        primero.focus()
      }
    }
  }

  const alTeclearResultado = (evento: KeyboardEvent<HTMLButtonElement>) => {
    const todos = resultados()
    const posicion = todos.indexOf(evento.currentTarget)
    if (evento.key === 'ArrowDown') {
      evento.preventDefault()
      todos[Math.min(posicion + 1, todos.length - 1)]?.focus()
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault()
      if (posicion <= 0) campo.current?.focus()
      else todos[posicion - 1]?.focus()
    } else if (evento.key === 'Escape') {
      evento.preventDefault()
      evento.stopPropagation()
      limpiar()
      campo.current?.focus()
    }
  }

  const alternar = (fileId: FileId) =>
    setExpandidos((previos) => {
      const siguiente = new Set(previos)
      if (siguiente.has(fileId)) siguiente.delete(fileId)
      else siguiente.add(fileId)
      return siguiente
    })

  const mensaje =
    consulta.trim() === ''
      ? ''
      : respuesta.estado === 'corta'
        ? ui.minChars
        : respuesta.estado === 'vacia'
          ? ui.none(retrasada.trim())
          : ui.summary(respuesta.total, respuesta.archivos)

  return (
    <div className="flex flex-col gap-2 px-3 pb-3">
      <div className="relative">
        <input
          ref={campo}
          type="search"
          aria-label={ui.label}
          placeholder={ui.placeholder}
          value={consulta}
          onChange={(evento) => setConsulta(evento.target.value)}
          onKeyDown={alTeclearCampo}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded border border-line bg-bg py-1.5 pr-8 pl-2.5 text-[0.8125rem] text-fg placeholder:text-fg-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {consulta !== '' && (
          <button
            type="button"
            aria-label={ui.clear}
            title={ui.clear}
            onClick={() => {
              limpiar()
              campo.current?.focus()
            }}
            className="absolute top-1/2 right-1.5 grid size-5 -translate-y-1/2 place-items-center rounded hover:bg-hover"
          >
            <Icon name="close" className="size-3.5" />
          </button>
        )}
      </div>

      <p role="status" className="min-h-4 text-xs text-fg-muted">
        {mensaje}
      </p>

      <div ref={lista}>
        {respuesta.estado === 'resultados' && (
          <ul aria-label={ui.resultsLabel} className="flex flex-col gap-2">
            {respuesta.grupos.map((grupo) => {
              const archivo = getFile(grupo.fileId)
              const abierto = expandidos.has(grupo.fileId)
              const visibles = abierto ? grupo.hits : grupo.hits.slice(0, MAX_POR_ARCHIVO)
              const ocultos = grupo.hits.length - MAX_POR_ARCHIVO
              return (
                <li key={grupo.fileId}>
                  <h3 className="flex items-center gap-2 px-1 py-1 text-xs font-semibold">
                    <FileIcon tipo={archivo.tipo} />
                    <span className="truncate">{archivo.nombre}</span>
                    <span className="ml-auto rounded-full bg-hover px-1.5 text-fg-muted">
                      {grupo.hits.length}
                    </span>
                  </h3>
                  <ul>
                    {visibles.map((hit) => (
                      <li key={hit.entrada.id}>
                        <button
                          type="button"
                          data-hit=""
                          aria-label={etiquetaDe(archivo.nombre, hit)}
                          onClick={() => elegir(hit)}
                          onKeyDown={alTeclearResultado}
                          className="block w-full rounded px-2 py-1.5 text-left text-[0.8125rem] hover:bg-hover focus-visible:bg-selection"
                        >
                          {hit.entrada.seccion && (
                            <span className="block text-xs text-fg-muted">
                              <Resaltado
                                partes={
                                  hit.seccionPartes ?? [
                                    { texto: hit.entrada.seccion, resaltado: false },
                                  ]
                                }
                              />
                            </span>
                          )}
                          <span className="block break-words text-fg">
                            <Resaltado partes={hit.partes} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {ocultos > 0 && (
                    <button
                      type="button"
                      aria-expanded={abierto}
                      onClick={() => alternar(grupo.fileId)}
                      className="mt-1 ml-2 text-xs text-accent hover:underline"
                    >
                      {abierto ? ui.showLess : ui.showMore(ocultos)}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
