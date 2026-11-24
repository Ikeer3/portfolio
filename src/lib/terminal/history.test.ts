import { describe, expect, it } from 'vitest'
import { anterior, HISTORIAL_VACIO, MAX_HISTORIAL, registrar, siguiente } from './history'

const con = (...lineas: string[]) => lineas.reduce(registrar, HISTORIAL_VACIO)

describe('registrar', () => {
  it('guarda las líneas en orden', () => {
    expect(con('help', 'about').entradas).toEqual(['help', 'about'])
  })

  it('no guarda líneas vacías ni la misma dos veces seguidas', () => {
    expect(con('help', '  ', 'help', 'help').entradas).toEqual(['help'])
    expect(con('help', 'about', 'help').entradas).toEqual(['help', 'about', 'help'])
  })

  it('recorta los espacios de los extremos', () => {
    expect(con('  skills  ').entradas).toEqual(['skills'])
  })

  it('conserva como máximo 100 entradas, descartando las más antiguas', () => {
    const muchas = Array.from({ length: MAX_HISTORIAL + 20 }, (_, i) => `cmd${i}`)
    const historial = con(...muchas)
    expect(historial.entradas).toHaveLength(MAX_HISTORIAL)
    expect(historial.entradas[0]).toBe('cmd20')
  })

  it('al ejecutar, vuelve a «no navegando»', () => {
    const navegando = anterior(con('a', 'b'), '').historial
    expect(registrar(navegando, 'c').indice).toBeNull()
  })
})

describe('navegación con ↑ y ↓', () => {
  it('↑ recorre de la más reciente a la más antigua y se queda en la primera', () => {
    let h = con('uno', 'dos', 'tres')
    const textos: string[] = []
    for (let i = 0; i < 5; i++) {
      const n = anterior(h, '')
      h = n.historial
      textos.push(n.texto)
    }
    expect(textos).toEqual(['tres', 'dos', 'uno', 'uno', 'uno'])
  })

  it('↓ avanza hacia lo más reciente y, al pasar la última, devuelve lo que se estaba escribiendo', () => {
    let h = con('uno', 'dos')
    h = anterior(h, 'borrador a medias').historial
    h = anterior(h, 'dos').historial
    const a = siguiente(h, 'uno')
    expect(a.texto).toBe('dos')
    const b = siguiente(a.historial, 'dos')
    expect(b.texto).toBe('borrador a medias')
    expect(b.historial.indice).toBeNull()
  })

  it('con el historial vacío no cambia nada', () => {
    expect(anterior(HISTORIAL_VACIO, 'escribiendo').texto).toBe('escribiendo')
  })

  it('↓ sin haber navegado no cambia el texto', () => {
    expect(siguiente(con('uno'), 'texto').texto).toBe('texto')
  })

  it('el borrador solo se guarda la primera vez, no se pisa al seguir subiendo', () => {
    let h = con('uno', 'dos')
    h = anterior(h, 'mi borrador').historial
    h = anterior(h, 'dos').historial
    expect(h.borrador).toBe('mi borrador')
  })
})
