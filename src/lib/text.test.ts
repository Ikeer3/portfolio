import { describe, expect, it } from 'vitest'
import { normalize, normalizeWithMap } from './text'

describe('normalize', () => {
  it('quita tildes y mayúsculas', () => {
    expect(normalize('  Sobre MÍ ')).toBe('sobre mi')
    expect(normalize('Pestaña')).toBe('pestana')
    expect(normalize('Ñandú')).toBe('nandu')
  })
})

describe('normalizeWithMap', () => {
  it('produce el mismo texto que normalize, sin recortar espacios', () => {
    expect(normalizeWithMap('Sobre MÍ').norm).toBe('sobre mi')
  })

  it('cada carácter normalizado apunta a su posición en el original', () => {
    const { norm, inicios, finales } = normalizeWithMap('Año ñ')
    expect(norm).toBe('ano n')
    expect(inicios).toEqual([0, 1, 2, 3, 4])
    expect(finales).toEqual([1, 2, 3, 4, 5])
  })

  it('funciona con tildes escritas como letra más marca combinada', () => {
    const descompuesto = 'cafe\u0301' // «café» con la tilde como carácter aparte
    const { norm, finales } = normalizeWithMap(descompuesto)
    expect(norm).toBe('cafe')
    // La «e» abarca también la marca combinada: el resaltado no deja la tilde fuera
    expect(finales[3]).toBe(5)
  })

  it('mantiene el mapa coherente con caracteres fuera del plano básico', () => {
    const { norm, inicios, finales } = normalizeWithMap('a😀b')
    expect(norm).toBe('a😀b')
    expect(inicios).toEqual([0, 1, 3])
    expect(finales).toEqual([1, 3, 4])
  })
})
