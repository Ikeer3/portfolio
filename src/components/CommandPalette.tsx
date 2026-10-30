import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useUi } from '@/content'
import { runCommand } from '@/lib/commands/definitions'
import { buildPaletteSections, type PaletteItem } from '@/lib/palette'
import { isMac } from '@/lib/platform'
import { useOverlayStore } from '@/store/overlays'
import { useWorkspaceStore } from '@/store/workspace'
import { FileIcon } from './FileIcon'
import { getFile } from '@/content/files'
import { Overlay } from './Overlay'

function PaletteDialog() {
  const ui = useUi()
  const hide = useOverlayStore((estado) => estado.hide)
  const openFile = useWorkspaceStore((estado) => estado.openFile)
  const base = useId()
  const [consulta, setConsulta] = useState('')
  const [activo, setActivo] = useState(0)
  const lista = useRef<HTMLUListElement>(null)

  const secciones = useMemo(
    () => buildPaletteSections(consulta, ui, isMac()),
    [consulta, ui],
  )
  const items = secciones.flatMap((seccion) => seccion.items)
  // Solo se puede navegar y elegir entre los elementos disponibles
  const elegibles = items
    .map((item, indice) => (item.habilitado ? indice : -1))
    .filter((i) => i >= 0)
  const indiceActivo = elegibles.includes(activo) ? activo : (elegibles[0] ?? -1)
  const idOpcion = (indice: number) => `${base}-opcion-${indice}`

  useEffect(() => {
    if (indiceActivo < 0) return
    document
      .getElementById(idOpcion(indiceActivo))
      ?.scrollIntoView?.({ block: 'nearest' })
  })

  const ejecutar = (item: PaletteItem) => {
    if (!item.habilitado) return
    hide()
    if (item.tipo === 'archivo') openFile(item.id)
    else void runCommand(item.id)
  }

  const mover = (paso: 1 | -1) => {
    if (elegibles.length === 0) return
    const posicion = elegibles.indexOf(indiceActivo)
    setActivo(elegibles[(posicion + paso + elegibles.length) % elegibles.length] ?? 0)
  }

  const alTeclear = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === 'ArrowDown') {
      evento.preventDefault()
      mover(1)
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault()
      mover(-1)
    } else if (evento.key === 'Enter') {
      evento.preventDefault()
      const item = items[indiceActivo]
      if (item) ejecutar(item)
    }
  }

  let contador = -1
  return (
    <Overlay titulo={ui.palette.title} alCerrar={hide} anclaje="arriba" ancho="max-w-2xl">
      <div className="border-b border-line p-3">
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${base}-lista`}
          aria-activedescendant={indiceActivo >= 0 ? idOpcion(indiceActivo) : undefined}
          aria-autocomplete="list"
          aria-label={ui.palette.title}
          placeholder={ui.palette.placeholder}
          value={consulta}
          onChange={(evento) => {
            setConsulta(evento.target.value)
            setActivo(0)
          }}
          onKeyDown={alTeclear}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded border border-line bg-bg px-3 py-2 text-fg placeholder:text-fg-muted"
        />
        <p role="status" className="sr-only">
          {items.length === 0
            ? ui.palette.noResults(consulta)
            : ui.palette.results(items.length)}
        </p>
      </div>

      <ul
        ref={lista}
        id={`${base}-lista`}
        role="listbox"
        aria-label={ui.palette.title}
        className="min-h-0 flex-1 overflow-y-auto py-1"
      >
        {secciones.map((seccion) => (
          <li key={seccion.id} role="presentation">
            <ul role="group" aria-label={seccion.titulo}>
              <li
                role="presentation"
                aria-hidden="true"
                className="px-4 pt-2 pb-1 text-xs font-semibold tracking-wider text-fg-muted uppercase"
              >
                {seccion.titulo}
              </li>
              {seccion.items.map((item) => {
                contador += 1
                const indice = contador
                const seleccionado = indice === indiceActivo
                return (
                  // Patrón combobox: el teclado lo gestiona el campo de texto (aria-activedescendant)
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                  <li
                    key={item.clave}
                    id={idOpcion(indice)}
                    role="option"
                    aria-selected={seleccionado}
                    aria-disabled={!item.habilitado || undefined}
                    onMouseMove={() => item.habilitado && setActivo(indice)}
                    onClick={() => ejecutar(item)}
                    className={`flex items-center gap-3 px-4 py-2 text-[0.8125rem] ${
                      item.habilitado
                        ? 'cursor-pointer'
                        : 'cursor-not-allowed text-fg-muted'
                    } ${seleccionado ? 'bg-selection shadow-[inset_2px_0_0_var(--accent)]' : ''}`}
                  >
                    {item.tipo === 'archivo' && <FileIcon tipo={getFile(item.id).tipo} />}
                    <span className="flex-1 truncate">{item.etiqueta}</span>
                    {item.tipo === 'archivo' && (
                      <span className="text-xs text-fg-muted">{item.detalle}</span>
                    )}
                    {item.tipo === 'comando' && item.motivo && (
                      <span className="text-xs text-fg-muted">{item.motivo}</span>
                    )}
                    {item.tipo === 'comando' && item.tecla && item.habilitado && (
                      <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-xs text-fg-muted">
                        {item.tecla}
                      </kbd>
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
        {items.length === 0 && (
          <li
            role="presentation"
            aria-hidden="true"
            className="px-4 py-6 text-center text-fg-muted"
          >
            {ui.palette.noResults(consulta)}
          </li>
        )}
      </ul>
      <p className="border-t border-line px-4 py-2 text-xs text-fg-muted">
        {ui.palette.hint}
      </p>
    </Overlay>
  )
}

// Se monta solo mientras está abierta, así cada apertura empieza con la búsqueda vacía
export function CommandPalette() {
  const abierta = useOverlayStore((estado) => estado.open === 'palette')
  return abierta ? <PaletteDialog /> : null
}
