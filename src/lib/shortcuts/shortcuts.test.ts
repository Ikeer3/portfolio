import { describe, expect, it } from 'vitest'
import { formatShortcut, getShortcut, matchesShortcut, SHORTCUTS } from './definitions'

const evento = (parcial: Partial<KeyboardEvent>) => ({
  key: '',
  code: '',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...parcial,
})

describe('matchesShortcut', () => {
  const paleta = getShortcut('palette')

  it('Ctrl+P activa la paleta en Windows y Linux, sin distinguir mayúsculas', () => {
    expect(matchesShortcut(evento({ key: 'p', ctrlKey: true }), paleta, false)).toBe(true)
    expect(matchesShortcut(evento({ key: 'P', ctrlKey: true }), paleta, false)).toBe(true)
  })

  it('en Mac se usa Cmd y Ctrl no cuenta', () => {
    expect(matchesShortcut(evento({ key: 'p', metaKey: true }), paleta, true)).toBe(true)
    expect(matchesShortcut(evento({ key: 'p', ctrlKey: true }), paleta, true)).toBe(false)
  })

  it('en Windows, Cmd (la tecla Windows) no activa el atajo', () => {
    expect(matchesShortcut(evento({ key: 'p', metaKey: true }), paleta, false)).toBe(
      false,
    )
  })

  it('no se activa sin modificador ni con otros modificadores añadidos', () => {
    expect(matchesShortcut(evento({ key: 'p' }), paleta, false)).toBe(false)
    expect(
      matchesShortcut(evento({ key: 'p', ctrlKey: true, shiftKey: true }), paleta, false),
    ).toBe(false)
    expect(
      matchesShortcut(evento({ key: 'p', ctrlKey: true, altKey: true }), paleta, false),
    ).toBe(false)
  })

  it('el acento grave se detecta por el código físico, no por el carácter', () => {
    const terminal = getShortcut('terminal')
    // En teclado español esta tecla produce una tecla muerta: key no es "`"
    const dead = evento({ key: 'Dead', code: 'Backquote', ctrlKey: true })
    expect(matchesShortcut(dead, terminal, false)).toBe(true)
    expect(
      matchesShortcut(
        evento({ key: '`', code: 'Digit1', ctrlKey: true }),
        terminal,
        false,
      ),
    ).toBe(false)
  })

  it('los atajos sin tecla propia (historial) nunca coinciden', () => {
    expect(
      matchesShortcut(evento({ key: 'ArrowUp' }), getShortcut('history'), false),
    ).toBe(false)
  })
})

describe('formatShortcut', () => {
  it('escribe Ctrl+tecla o ⌘tecla según la plataforma', () => {
    expect(formatShortcut(getShortcut('palette'), false)).toBe('Ctrl+P')
    expect(formatShortcut(getShortcut('palette'), true)).toBe('⌘P')
    expect(formatShortcut(getShortcut('terminal'), false)).toBe('Ctrl+`')
  })

  it('los atajos sin modificador se escriben tal cual', () => {
    expect(formatShortcut(getShortcut('close'), false)).toBe('Esc')
    expect(formatShortcut(getShortcut('history'), true)).toBe('↑ / ↓')
  })
})

describe('atajos de zoom', () => {
  const mas = getShortcut('zoomIn')
  const menos = getShortcut('zoomOut')
  const cero = getShortcut('zoomReset')

  it('Ctrl+ + acerca, con la tecla + o con = (teclado inglés), con o sin Mayús', () => {
    expect(matchesShortcut(evento({ key: '+', ctrlKey: true }), mas, false)).toBe(true)
    expect(matchesShortcut(evento({ key: '=', ctrlKey: true }), mas, false)).toBe(true)
    expect(
      matchesShortcut(evento({ key: '+', ctrlKey: true, shiftKey: true }), mas, false),
    ).toBe(true)
  })

  it('Ctrl+ - aleja y Ctrl+0 restablece', () => {
    expect(matchesShortcut(evento({ key: '-', ctrlKey: true }), menos, false)).toBe(true)
    expect(
      matchesShortcut(evento({ key: '_', ctrlKey: true, shiftKey: true }), menos, false),
    ).toBe(true)
    expect(matchesShortcut(evento({ key: '0', ctrlKey: true }), cero, false)).toBe(true)
  })

  it('Mayús sí impide Ctrl+0, y Alt impide todos (AltGr en teclado español)', () => {
    expect(
      matchesShortcut(evento({ key: '0', ctrlKey: true, shiftKey: true }), cero, false),
    ).toBe(false)
    expect(
      matchesShortcut(evento({ key: '+', ctrlKey: true, altKey: true }), mas, false),
    ).toBe(false)
  })

  it('en Mac usan Cmd, y se escriben como Ctrl++, Ctrl+- y Ctrl+0', () => {
    expect(matchesShortcut(evento({ key: '+', metaKey: true }), mas, true)).toBe(true)
    expect(formatShortcut(mas, false)).toBe('Ctrl++')
    expect(formatShortcut(menos, true)).toBe('⌘-')
    expect(formatShortcut(cero, false)).toBe('Ctrl+0')
  })
})

describe('lista de atajos', () => {
  it('incluye los atajos del prompt y los de zoom y ninguno que el navegador no deje interceptar', () => {
    expect(SHORTCUTS.map((atajo) => atajo.id).sort()).toEqual(
      [
        'assistant',
        'close',
        'history',
        'palette',
        'sidebar',
        'terminal',
        'zoomIn',
        'zoomOut',
        'zoomReset',
      ].sort(),
    )
    for (const atajo of SHORTCUTS) {
      expect(atajo.display).not.toMatch(/F11/i)
      expect(atajo.key === 'c' && atajo.mod).toBe(false)
    }
  })
})
