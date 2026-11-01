import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getContent, getUi } from '@/content'
import { FILES } from '@/content/files'
import { PAGES } from '@/pages'
import { buildSearchIndex } from './index'

// Guarda de coherencia: cada fragmento indexado debe poder localizarse en su página.
// Si alguien añade contenido al índice sin su ancla, o quita una ancla de una página,
// esta prueba lo detecta antes de que la búsqueda lleve «a ninguna parte».
describe('anclas de la búsqueda', () => {
  const indice = buildSearchIndex(getContent(), getUi())

  for (const archivo of FILES) {
    const anclas = [
      ...new Set(indice.filter((e) => e.fileId === archivo.id).map((e) => e.ancla)),
    ]
    it(`${archivo.nombre}: todas las anclas del índice existen en su página (${anclas.length})`, () => {
      const Pagina = PAGES[archivo.id]
      const { container } = render(<Pagina />)
      for (const ancla of anclas) {
        expect(container.querySelector(`[id="${ancla}"]`), ancla).not.toBeNull()
      }
      // Un id repetido haría que la búsqueda llevara siempre al primer elemento
      const ids = [...container.querySelectorAll('[id]')].map((elemento) => elemento.id)
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
    })
  }

  it('el índice tiene fragmentos de las siete páginas', () => {
    expect(new Set(indice.map((e) => e.fileId)).size).toBe(7)
  })
})
