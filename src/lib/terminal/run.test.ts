import { describe, expect, it } from 'vitest'
import { COMANDOS } from './commands'
import { distancia, findCommand, runLine, suggestCommand } from './run'

const textos = (r: Awaited<ReturnType<typeof runLine>>) => r.salida.map((l) => l.texto)

describe('registro de comandos', () => {
  it('los nombres y alias no se repiten entre comandos', () => {
    const todos = COMANDOS.flatMap((c) => [c.nombre, ...(c.alias ?? [])])
    expect(new Set(todos).size).toBe(todos.length)
  })

  it('encuentra un comando por su nombre o por un alias', () => {
    expect(findCommand('help')?.nombre).toBe('help')
    expect(findCommand('ayuda')?.nombre).toBe('help')
    expect(findCommand('cls')?.nombre).toBe('clear')
    expect(findCommand('noexiste')).toBeUndefined()
  })
})

describe('distancia y sugerencias', () => {
  it('calcula la distancia de edición', () => {
    expect(distancia('help', 'help')).toBe(0)
    expect(distancia('hepl', 'help')).toBe(2)
    expect(distancia('hlp', 'help')).toBe(1)
    expect(distancia('', 'abc')).toBe(3)
  })

  it('sugiere el comando parecido y nada si no hay ninguno cerca', () => {
    expect(suggestCommand('hepl')).toBe('help')
    expect(suggestCommand('clar')).toBe('clear')
    expect(suggestCommand('xyzxyz')).toBeNull()
  })
})

describe('runLine', () => {
  it('una línea vacía no produce salida', async () => {
    expect((await runLine('   ')).salida).toEqual([])
  })

  it('un comando desconocido da un mensaje amable, con sugerencia si hay una cercana', async () => {
    const conSugerencia = textos(await runLine('hepl'))
    expect(conSugerencia[0]).toBe('Comando no encontrado: hepl')
    expect(conSugerencia).toContain('¿Quisiste decir "help"?')
    expect(conSugerencia).toContain('Escribe "help" para ver lo que puedo hacer.')
    const sinSugerencia = textos(await runLine('xyzxyz'))
    expect(sinSugerencia.some((t) => t.includes('Quisiste decir'))).toBe(false)
    expect((await runLine('hepl')).salida[0]?.tono).toBe('error')
  })

  it('no distingue mayúsculas en el nombre del comando', async () => {
    expect((await runLine('CLEAR')).limpiar).toBe(true)
  })

  it('clear limpia la pantalla sin escribir nada', async () => {
    const resultado = await runLine('clear')
    expect(resultado.limpiar).toBe(true)
    expect(resultado.salida).toEqual([])
  })

  it('help lista todos los comandos registrados con su descripción', async () => {
    const salida = textos(await runLine('help')).join('\n')
    for (const comando of COMANDOS) expect(salida).toContain(comando.nombre)
    expect(salida).toContain('Comandos disponibles:')
    expect(salida).toContain('Tab autocompleta')
  })
})
