import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useViewStore } from '@/store/view'
import { useFullscreenSync } from './useFullscreenSync'

function Sonda() {
  useFullscreenSync()
  return null
}

describe('useFullscreenSync', () => {
  afterEach(() => {
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      configurable: true,
    })
  })

  it('refleja en el estado los cambios de pantalla completa, también los hechos con Esc o F11', () => {
    render(<Sonda />)
    expect(useViewStore.getState().fullscreen).toBe(false)
    Object.defineProperty(document, 'fullscreenElement', {
      value: document.documentElement,
      configurable: true,
    })
    act(() => void document.dispatchEvent(new Event('fullscreenchange')))
    expect(useViewStore.getState().fullscreen).toBe(true)
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      configurable: true,
    })
    act(() => void document.dispatchEvent(new Event('fullscreenchange')))
    expect(useViewStore.getState().fullscreen).toBe(false)
  })
})
