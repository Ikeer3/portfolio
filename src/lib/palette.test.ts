import { beforeEach, describe, expect, it } from 'vitest'
import { getUi } from '@/content'
import { useWorkspaceStore } from '@/store/workspace'
import { buildPaletteSections, scoreMatch } from './palette'
import { normalize } from './text'

const ui = getUi()
const claves = (consulta: string) =>
  buildPaletteSections(consulta, ui, false).flatMap((s) => s.items.map((i) => i.clave))

beforeEach(() => useWorkspaceStore.setState({ tabs: ['home'], activeId: 'home' }))

describe('normalize', () => {
  it('quita tildes y mayúsculas', () => {
    expect(normalize('  Sobre MÍ ')).toBe('sobre mi')
    expect(normalize('Pestaña')).toBe('pestana')
  })
})

describe('scoreMatch', () => {
  it('una búsqueda vacía coincide con todo', () => {
    expect(scoreMatch('', 'cualquier cosa')).toBeGreaterThan(0)
  })

  it('exige todas las palabras y valora más el inicio', () => {
    expect(scoreMatch('pest sig', 'Pestaña siguiente')).toBeGreaterThan(0)
    expect(scoreMatch('pest xyz', 'Pestaña siguiente')).toBe(0)
    expect(scoreMatch('pes', 'Pestaña siguiente')).toBeGreaterThan(
      scoreMatch('sig', 'Pestaña siguiente') - 1,
    )
  })

  it('ignora tildes y mayúsculas', () => {
    expect(scoreMatch('sobre mi', 'Sobre mí')).toBeGreaterThan(0)
  })
})

describe('secciones de la paleta', () => {
  it('sin búsqueda ofrece comandos y archivos, con los destacados primero', () => {
    const secciones = buildPaletteSections('', ui, false)
    expect(secciones.map((s) => s.id)).toEqual(['comandos', 'archivos'])
    const comandos = secciones[0]!.items
    // Los disponibles van antes que los «Próximamente»; el tema y el CV están entre los primeros
    const disponibles = comandos.filter((c) => c.habilitado).map((c) => c.clave)
    expect(disponibles.slice(0, 2)).toEqual(['comando:changeTheme', 'comando:downloadCv'])
    expect(secciones[1]!.items).toHaveLength(7)
  })

  it('no se lista a sí misma ni los comandos que abren la paleta', () => {
    const todos = claves('')
    for (const id of ['openPalette', 'openFile', 'goToFile']) {
      expect(todos).not.toContain(`comando:${id}`)
    }
  })

  it('los comandos de fases futuras aparecen como Próximamente y no se pueden elegir', () => {
    const snake = buildPaletteSections('snake', ui, false)[0]!.items[0]!
    expect(snake.clave).toBe('comando:playSnake')
    expect(snake.habilitado).toBe(false)
    expect(snake.tipo === 'comando' && snake.motivo).toBe('Próximamente')
  })

  it('encuentra archivos por nombre y por el título de su página, sin tildes', () => {
    expect(claves('about')).toContain('archivo:about')
    expect(claves('sobre mi')).toContain('archivo:about')
    expect(claves('hab')).toContain('archivo:skills')
  })

  it('muestra el atajo de cada comando según la plataforma', () => {
    const asistente = buildPaletteSections('asistente', ui, true)[0]!.items[0]!
    expect(asistente.tipo === 'comando' && asistente.tecla).toBe('⌘K')
  })

  it('también encuentra los comandos por palabras alternativas en español', () => {
    expect(claves('asistente')).toContain('comando:openAssistant')
    expect(claves('juego')).toContain('comando:playSnake')
    expect(claves('curriculum')).toContain('comando:downloadCv')
    expect(claves('correo')).toContain('comando:copyEmail')
  })

  it('sin coincidencias no devuelve secciones', () => {
    expect(buildPaletteSections('zzzzqq', ui, false)).toEqual([])
  })

  it('un comando sin sentido ahora (cerrar pestaña sin pestañas) sale no disponible', () => {
    useWorkspaceStore.setState({ tabs: [], activeId: null })
    const cerrar = buildPaletteSections('cerrar pestana', ui, false)[0]!.items[0]!
    expect(cerrar.habilitado).toBe(false)
    expect(cerrar.tipo === 'comando' && cerrar.motivo).toBe('No disponible ahora')
  })
})
