import { describe, expect, it } from 'vitest'
import { parseLine, tokenize } from './parser'

describe('tokenize', () => {
  it('separa por espacios y ignora los repetidos', () => {
    expect(tokenize('  open   about.html ')).toEqual(['open', 'about.html'])
  })

  it('las comillas agrupan palabras con espacios', () => {
    expect(tokenize('echo "hola mundo" adiós')).toEqual(['echo', 'hola mundo', 'adiós'])
    expect(tokenize("echo 'a b'")).toEqual(['echo', 'a b'])
  })

  it('una comilla de un tipo dentro de la otra se conserva', () => {
    expect(tokenize(`say "it's fine"`)).toEqual(['say', "it's fine"])
  })

  it('una comilla sin cerrar agrupa hasta el final en lugar de fallar', () => {
    expect(tokenize('echo "sin cerrar aquí')).toEqual(['echo', 'sin cerrar aquí'])
  })

  it('unas comillas vacías son un argumento vacío', () => {
    expect(tokenize('cmd ""')).toEqual(['cmd', ''])
  })

  it('una línea vacía o de espacios no tiene palabras', () => {
    expect(tokenize('')).toEqual([])
    expect(tokenize('   \t ')).toEqual([])
  })
})

describe('parseLine', () => {
  it('el nombre va en minúsculas y los argumentos se conservan tal cual', () => {
    expect(parseLine('  THEME  Dark ')).toEqual({ nombre: 'theme', args: ['Dark'] })
  })

  it('una línea vacía no es un comando', () => {
    expect(parseLine('')).toBeNull()
    expect(parseLine('    ')).toBeNull()
  })

  it('un comando sin argumentos', () => {
    expect(parseLine('help')).toEqual({ nombre: 'help', args: [] })
  })

  it('no interpreta nada como código: «rm -rf /» es solo un nombre y dos argumentos', () => {
    expect(parseLine('rm -rf /')).toEqual({ nombre: 'rm', args: ['-rf', '/'] })
  })
})
