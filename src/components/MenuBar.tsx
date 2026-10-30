import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useUi } from '@/content'
import { runCommand } from '@/lib/commands/definitions'
import {
  buildMenuItems,
  esElegible,
  MENUS,
  type MenuId,
  type MenuItem,
} from '@/lib/menus'
import { isMac } from '@/lib/platform'
import { useDismiss } from '@/hooks/useDismiss'
import { useWorkspaceStore } from '@/store/workspace'

const IDS: readonly MenuId[] = MENUS.map((menu) => menu.id)

type Enfoque = 'primero' | 'ultimo' | null

// Barra de menús con desplegables. Patrón WAI-ARIA «menubar»: una sola parada de tabulador,
// flechas para moverse entre menús y entre opciones, Enter o Espacio para elegir, Escape para cerrar.
export function MenuBar() {
  const ui = useUi()
  const recientes = useWorkspaceStore((estado) => estado.recent)
  const openFile = useWorkspaceStore((estado) => estado.openFile)
  const [abierto, setAbierto] = useState<MenuId | null>(null)
  const [enfoque, setEnfoque] = useState<Enfoque>(null)
  const [conFoco, setConFoco] = useState<MenuId>('file')
  const contenedor = useRef<HTMLElement>(null)
  const botones = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({})
  const opciones = useRef<(HTMLButtonElement | null)[]>([])

  const cerrar = useCallback(() => {
    setAbierto(null)
    setEnfoque(null)
  }, [])
  useDismiss(contenedor, abierto !== null, cerrar)

  const items: MenuItem[] = abierto ? buildMenuItems(abierto, ui, isMac(), recientes) : []
  const elegibles = items
    .map((item, i) => (esElegible(item) ? i : -1))
    .filter((i) => i >= 0)

  // Al abrir con teclado, el foco pasa a la primera (o última) opción elegible
  useEffect(() => {
    if (!abierto || !enfoque) return
    const destino = enfoque === 'primero' ? elegibles[0] : elegibles[elegibles.length - 1]
    if (destino !== undefined) opciones.current[destino]?.focus()
  }, [abierto, enfoque]) // eslint-disable-line react-hooks/exhaustive-deps

  const abrir = (id: MenuId, conEnfoque: Enfoque) => {
    setAbierto(id)
    setEnfoque(conEnfoque)
    setConFoco(id)
  }

  const vecino = (id: MenuId, paso: 1 | -1): MenuId =>
    IDS[(IDS.indexOf(id) + paso + IDS.length) % IDS.length] as MenuId

  const irAlVecino = (id: MenuId, paso: 1 | -1) => {
    const siguiente = vecino(id, paso)
    if (abierto) abrir(siguiente, 'primero')
    else {
      setConFoco(siguiente)
      botones.current[siguiente]?.focus()
    }
  }

  const alTeclearMenu = (evento: KeyboardEvent<HTMLButtonElement>, id: MenuId) => {
    const acciones: Record<string, () => void> = {
      ArrowRight: () => irAlVecino(id, 1),
      ArrowLeft: () => irAlVecino(id, -1),
      ArrowDown: () => abrir(id, 'primero'),
      ArrowUp: () => abrir(id, 'ultimo'),
      Enter: () => (abierto === id ? cerrar() : abrir(id, 'primero')),
      ' ': () => (abierto === id ? cerrar() : abrir(id, 'primero')),
      Escape: cerrar,
      Home: () => {
        setConFoco(IDS[0] as MenuId)
        botones.current[IDS[0] as MenuId]?.focus()
      },
      End: () => {
        const ultimo = IDS[IDS.length - 1] as MenuId
        setConFoco(ultimo)
        botones.current[ultimo]?.focus()
      },
    }
    const accion = acciones[evento.key]
    if (!accion) return
    evento.preventDefault()
    accion()
  }

  const activar = (item: MenuItem) => {
    if (!abierto || !esElegible(item)) return
    const origen = abierto
    cerrar()
    // El foco vuelve al menú de origen; si el comando abre un panel, este lo recordará al cerrarse
    botones.current[origen]?.focus()
    if (item.tipo === 'archivo') openFile(item.id)
    else if (item.tipo === 'comando') void runCommand(item.id)
  }

  const alTeclearOpcion = (evento: KeyboardEvent<HTMLButtonElement>, indice: number) => {
    if (!abierto) return
    const posicion = elegibles.indexOf(indice)
    const mover = (destino: number | undefined) => {
      if (destino !== undefined) opciones.current[destino]?.focus()
    }
    const acciones: Record<string, () => void> = {
      ArrowDown: () => mover(elegibles[(posicion + 1) % elegibles.length]),
      ArrowUp: () =>
        mover(elegibles[(posicion - 1 + elegibles.length) % elegibles.length]),
      Home: () => mover(elegibles[0]),
      End: () => mover(elegibles[elegibles.length - 1]),
      ArrowRight: () => irAlVecino(abierto, 1),
      ArrowLeft: () => irAlVecino(abierto, -1),
      Escape: () => {
        const origen = abierto
        cerrar()
        botones.current[origen]?.focus()
      },
      Tab: cerrar,
    }
    const accion = acciones[evento.key]
    if (!accion) return
    if (evento.key !== 'Tab') evento.preventDefault()
    accion()
  }

  return (
    <nav
      ref={contenedor}
      aria-label={ui.menuBar.label}
      className="relative flex h-8 items-center border-b border-line bg-sidebar px-2 text-[0.8125rem]"
    >
      <ul role="menubar" aria-label={ui.menuBar.label} className="flex">
        {IDS.map((id) => (
          <li key={id} role="none" className="relative">
            <button
              ref={(el) => {
                botones.current[id] = el
              }}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={abierto === id}
              tabIndex={conFoco === id ? 0 : -1}
              onClick={() => (abierto === id ? cerrar() : abrir(id, null))}
              onFocus={() => setConFoco(id)}
              onMouseEnter={() => abierto && abierto !== id && abrir(id, null)}
              onKeyDown={(evento) => alTeclearMenu(evento, id)}
              className={`rounded px-2 py-1 hover:bg-hover ${abierto === id ? 'bg-hover' : ''}`}
            >
              {ui.menuBar.titles[id]}
            </button>

            {abierto === id && (
              <div
                role="menu"
                aria-label={ui.menuBar.titles[id]}
                className="absolute top-full left-0 z-40 mt-px min-w-64 rounded-md border border-line bg-sidebar py-1 shadow-2xl"
              >
                {items.map((item, indice) => {
                  if (item.tipo === 'separador') {
                    return (
                      <div
                        key={item.clave}
                        role="separator"
                        className="my-1 border-t border-line"
                      />
                    )
                  }
                  if (item.tipo === 'cabecera') {
                    return (
                      <div
                        key={item.clave}
                        role="presentation"
                        className="px-3 pt-1 pb-0.5 text-xs text-fg-muted"
                      >
                        {item.etiqueta}
                      </div>
                    )
                  }
                  if (item.tipo === 'vacio') {
                    return (
                      <div
                        key={item.clave}
                        role="menuitem"
                        aria-disabled="true"
                        className="px-3 py-1.5 text-fg-muted"
                      >
                        {item.etiqueta}
                      </div>
                    )
                  }
                  const elegible = esElegible(item)
                  return (
                    <button
                      key={item.clave}
                      ref={(el) => {
                        opciones.current[indice] = el
                      }}
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      aria-disabled={!elegible || undefined}
                      onClick={() => activar(item)}
                      onKeyDown={(evento) => alTeclearOpcion(evento, indice)}
                      onMouseMove={(evento) => elegible && evento.currentTarget.focus()}
                      className={`flex w-full items-center justify-between gap-6 px-3 py-1.5 text-left ${
                        elegible
                          ? 'hover:bg-selection focus-visible:bg-selection'
                          : 'cursor-default text-fg-muted'
                      }`}
                    >
                      <span>{item.etiqueta}</span>
                      {item.tipo === 'comando' && (item.motivo ?? item.tecla) && (
                        <span className="text-xs text-fg-muted">
                          {item.motivo ?? item.tecla}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
