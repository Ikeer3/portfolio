import { describe, expect, it } from 'vitest'
import { formatFullDate, formatRelative } from './relativeTime'

const AHORA = new Date('2026-11-02T12:00:00Z')
const hace = (segundos: number) =>
  new Date(AHORA.getTime() - segundos * 1000).toISOString()
const relativo = (segundos: number) =>
  formatRelative(hace(segundos), AHORA, 'ahora mismo')

describe('formatRelative', () => {
  it('menos de 45 segundos es «ahora mismo»', () => {
    expect(relativo(0)).toBe('ahora mismo')
    expect(relativo(30)).toBe('ahora mismo')
  })

  it('minutos, horas y días en español', () => {
    expect(relativo(60)).toBe('hace 1 minuto')
    expect(relativo(5 * 60)).toBe('hace 5 minutos')
    expect(relativo(2 * 3600)).toBe('hace 2 horas')
    expect(relativo(24 * 3600)).toBe('ayer')
    expect(relativo(3 * 24 * 3600)).toBe('hace 3 días')
  })

  it('semanas, meses y años', () => {
    expect(relativo(14 * 24 * 3600)).toBe('hace 2 semanas')
    expect(relativo(60 * 24 * 3600)).toBe('hace 2 meses')
    expect(relativo(800 * 24 * 3600)).toBe('hace 2 años')
  })

  it('una fecha futura (relojes desajustados) o inválida se trata como ahora', () => {
    expect(relativo(-3600)).toBe('ahora mismo')
    expect(formatRelative('no es una fecha', AHORA, 'ahora mismo')).toBe('ahora mismo')
  })
})

describe('formatFullDate', () => {
  it('escribe la fecha larga en español', () => {
    expect(formatFullDate('2026-11-02T12:00:00Z')).toMatch(/2 de noviembre de 2026/)
  })

  it('con una fecha inválida devuelve el texto original', () => {
    expect(formatFullDate('x')).toBe('x')
  })
})
