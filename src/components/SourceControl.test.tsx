import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { useOverlayStore } from '@/store/overlays'
import { useViewStore } from '@/store/view'
import { useWorkspaceStore } from '@/store/workspace'

const haceHoras = (horas: number) =>
  new Date(Date.now() - horas * 3600 * 1000).toISOString()

const commit = (horas: number, mensaje: string) => ({
  html_url: 'https://github.com/Ikeer3/portfolio/commit/abc',
  commit: { message: mensaje, committer: { date: haceHoras(horas) } },
})

// Sustituye fetch para que ningún test llegue a la red real
function simularGithub(respuestas: { repo: () => Response; commits: () => Response }) {
  const falso = vi.fn(async (url: string) =>
    url.includes('/commits') ? respuestas.commits() : respuestas.repo(),
  )
  vi.stubGlobal('fetch', falso)
  return falso
}

const todoBien = () =>
  simularGithub({
    repo: () => new Response(JSON.stringify({ default_branch: 'main' })),
    commits: () =>
      new Response(
        JSON.stringify([
          commit(2, 'feat: panel de Source control\n\ncuerpo'),
          commit(30, 'fix: algo'),
          commit(24 * 40, 'viejo'),
        ]),
      ),
  })

beforeEach(() => {
  window.sessionStorage.clear()
  useOverlayStore.getState().hide()
  useViewStore.getState().setZen(false)
  useWorkspaceStore.setState({ tabs: ['home'], activeId: 'home', recent: ['home'] })
})
afterEach(() => vi.unstubAllGlobals())

const boton = () => screen.getByRole('button', { name: 'Control de código fuente' })
const panel = () => screen.getByRole('dialog', { name: 'Control de código fuente' })

describe('popover de Source control', () => {
  it('el icono de la rama lo abre, y muestra «Consultando GitHub…» mientras carga', async () => {
    // La respuesta no llega hasta que la prueba lo decide: así se ve el estado de carga
    let soltar: () => void = () => {}
    const espera = new Promise<void>((resolver) => (soltar = resolver))
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        await espera
        return url.includes('/commits')
          ? new Response(JSON.stringify([commit(1, 'feat: x')]))
          : new Response(JSON.stringify({ default_branch: 'main' }))
      }),
    )
    const usuario = userEvent.setup()
    render(<App />)
    expect(boton()).toHaveAttribute('aria-expanded', 'false')
    await usuario.click(boton())
    expect(boton()).toHaveAttribute('aria-expanded', 'true')
    expect(within(panel()).getByRole('status')).toHaveTextContent('Consultando GitHub…')
    await act(async () => soltar())
    await within(panel()).findByText('Rama')
    expect(within(panel()).queryByText('Consultando GitHub…')).not.toBeInTheDocument()
  })

  it('muestra la rama, el último commit con su fecha relativa y los commits recientes', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    const dialogo = panel()
    await within(dialogo).findByText('feat: panel de Source control')
    expect(within(dialogo).getByText('main')).toBeInTheDocument()
    const fecha = dialogo.querySelector('time') as HTMLElement
    expect(fecha).toHaveTextContent('hace 2 horas')
    expect(fecha.getAttribute('title')).toMatch(/de \w+ de \d{4}/)
    // El commit de hace 40 días queda fuera de los 30 días
    expect(within(dialogo).getByText('2 en los últimos 30 días')).toBeInTheDocument()
    expect(within(dialogo).getByText('Datos en directo de GitHub')).toBeInTheDocument()
  })

  it('enlaza al repositorio en una pestaña nueva con rel seguro', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    const enlace = within(panel()).getByRole('link', { name: /ver en github/i })
    expect(enlace).toHaveAttribute('href', 'https://github.com/Ikeer3/portfolio')
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('la segunda vez que se abre usa la caché y no vuelve a llamar a GitHub', async () => {
    const falso = todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('Rama')
    expect(falso).toHaveBeenCalledTimes(2)
    await usuario.keyboard('{Escape}')
    await usuario.click(boton())
    await within(panel()).findByText('Datos guardados hace menos de 10 minutos')
    expect(falso).toHaveBeenCalledTimes(2)
  })

  it('no consulta GitHub hasta que se abre el panel', () => {
    const falso = todoBien()
    render(<App />)
    expect(falso).not.toHaveBeenCalled()
  })
})

describe('cuando GitHub falla', () => {
  const casos = [
    [404, 'No se encuentra el repositorio, o es privado.'],
    [429, 'GitHub ha limitado las consultas desde esta conexión. Inténtalo más tarde.'],
    [500, 'No se ha podido contactar con GitHub.'],
  ] as const

  for (const [estado, mensaje] of casos) {
    it(`con un ${estado} explica el motivo y muestra los datos de respaldo`, async () => {
      simularGithub({
        repo: () => new Response('{}', { status: estado }),
        commits: () => new Response('{}', { status: estado }),
      })
      const usuario = userEvent.setup()
      render(<App />)
      await usuario.click(boton())
      const dialogo = panel()
      await within(dialogo).findByText(mensaje)
      expect(within(dialogo).getByText('main')).toBeInTheDocument()
      expect(
        within(dialogo).getByText('docs: cerrar fase 6 en PROGRESS.md'),
      ).toBeInTheDocument()
      expect(
        within(dialogo).getByText(/Datos de respaldo \(instantánea del/),
      ).toBeInTheDocument()
    })
  }

  it('un fallo de red también acaba en el respaldo, sin romper la interfaz', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('No se ha podido contactar con GitHub.')
    expect(
      within(panel()).getByRole('link', { name: /ver en github/i }),
    ).toBeInTheDocument()
  })

  it('«Reintentar» vuelve a consultar y, si ahora funciona, muestra los datos reales', async () => {
    let falla = true
    const falso = vi.fn(async (url: string) => {
      if (falla) return new Response('{}', { status: 500 })
      return url.includes('/commits')
        ? new Response(JSON.stringify([commit(1, 'feat: ya funciona')]))
        : new Response(JSON.stringify({ default_branch: 'main' }))
    })
    vi.stubGlobal('fetch', falso)
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('No se ha podido contactar con GitHub.')
    falla = false
    await usuario.click(within(panel()).getByRole('button', { name: 'Reintentar' }))
    await within(panel()).findByText('feat: ya funciona')
    expect(
      within(panel()).queryByRole('button', { name: 'Reintentar' }),
    ).not.toBeInTheDocument()
    expect(within(panel()).getByText('Datos en directo de GitHub')).toBeInTheDocument()
  })

  it('los fallos no se guardan en la caché: abrir de nuevo vuelve a intentarlo', async () => {
    const falso = simularGithub({
      repo: () => new Response('{}', { status: 500 }),
      commits: () => new Response('{}', { status: 500 }),
    })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('No se ha podido contactar con GitHub.')
    await usuario.keyboard('{Escape}')
    await usuario.click(boton())
    await within(panel()).findByText('No se ha podido contactar con GitHub.')
    expect(falso.mock.calls.length).toBeGreaterThanOrEqual(4)
  })

  it('cerrar el panel mientras carga no provoca errores al llegar la respuesta', async () => {
    let resolver: (r: Response) => void = () => {}
    const pendiente = new Promise<Response>((r) => (resolver = r))
    vi.stubGlobal(
      'fetch',
      vi.fn(() => pendiente),
    )
    const errores = vi.spyOn(console, 'error').mockImplementation(() => {})
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await usuario.keyboard('{Escape}')
    await act(async () => {
      resolver(new Response('{}', { status: 500 }))
      await pendiente
    })
    expect(errores).not.toHaveBeenCalled()
    errores.mockRestore()
  })
})

describe('interacción', () => {
  it('se cierra con Escape devolviendo el foco, y al pulsar otra vez el icono', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await usuario.keyboard('{Escape}')
    expect(
      screen.queryByRole('dialog', { name: 'Control de código fuente' }),
    ).not.toBeInTheDocument()
    expect(boton()).toHaveFocus()
    await usuario.click(boton())
    await usuario.click(boton())
    expect(
      screen.queryByRole('dialog', { name: 'Control de código fuente' }),
    ).not.toBeInTheDocument()
  })

  it('solo hay un panel abierto: abrir Ajustes cierra Source control', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await usuario.click(screen.getByRole('button', { name: 'Ajustes' }))
    expect(
      screen.queryByRole('dialog', { name: 'Control de código fuente' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Ajustes' })).toBeInTheDocument()
  })

  it('la paleta lo encuentra por «git» y lo abre', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.keyboard('{Control>}p{/Control}')
    await usuario.keyboard('git{Enter}')
    expect(panel()).toBeInTheDocument()
  })

  it('Ver → Control de código fuente lo abre', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(screen.getByRole('menuitem', { name: 'Ver' }))
    await usuario.click(
      screen.getByRole('menuitem', { name: 'Control de código fuente' }),
    )
    expect(panel()).toBeInTheDocument()
  })

  it('al entrar en modo zen se cierra, y el comando saca del zen para poder verlo', async () => {
    todoBien()
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await usuario.click(screen.getByRole('button', { name: 'Minimizar' }))
    expect(
      screen.queryByRole('dialog', { name: 'Control de código fuente' }),
    ).not.toBeInTheDocument()
    await usuario.keyboard('{Control>}p{/Control}')
    await usuario.keyboard('git{Enter}')
    expect(useViewStore.getState().zen).toBe(false)
    expect(panel()).toBeInTheDocument()
  })
})

// Respuestas distintas según el repositorio que se pida
type Repositorio = { rama: string; mensaje: string; autor: string } | number
function simularVarios(
  repos: Record<string, Repositorio>,
  retrasos: Record<string, Promise<void>> = {},
) {
  const falso = vi.fn(async (url: string) => {
    const nombre = /\/repos\/[^/]+\/([^/?]+)/.exec(url)?.[1] ?? ''
    await retrasos[nombre]
    const repo = repos[nombre]
    if (repo === undefined || typeof repo === 'number') {
      return new Response('{}', { status: repo ?? 404 })
    }
    return url.includes('/commits')
      ? new Response(
          JSON.stringify([
            {
              html_url: 'u',
              commit: {
                message: repo.mensaje,
                author: { name: repo.autor },
                committer: { date: haceHoras(5) },
              },
            },
          ]),
        )
      : new Response(JSON.stringify({ default_branch: repo.rama }))
  })
  vi.stubGlobal('fetch', falso)
  return falso
}

const PORTFOLIO = { rama: 'main', mensaje: 'feat: portfolio', autor: 'Iker Santos' }
const FLOTA = {
  rama: 'master',
  mensaje: 'Disparos terminado',
  autor: 'Compañera de clase',
}
const COCHES = { rama: 'main', mensaje: 'Carreras listas', autor: 'Otro compañero' }
const selector = () => within(panel()).getByRole('combobox', { name: 'Repositorio' })

describe('selector de repositorio', () => {
  it('ofrece el portfolio y los repositorios de los proyectos, con el portfolio elegido', async () => {
    simularVarios({ portfolio: PORTFOLIO })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    const opciones = within(selector()).getAllByRole('option')
    expect(opciones.map((o) => o.textContent)).toEqual([
      'portfolio',
      'competicionCochesDAM',
      'hundirFlota',
      'moodboardGrid',
    ])
    expect(selector()).toHaveValue('Ikeer3/portfolio')
    await within(panel()).findByText('feat: portfolio')
  })

  it('al elegir otro repositorio consulta ese y muestra su rama, su commit y su autor', async () => {
    const falso = simularVarios({ portfolio: PORTFOLIO, hundirFlota: FLOTA })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('feat: portfolio')
    await usuario.selectOptions(selector(), 'hundirFlota')
    await within(panel()).findByText('Disparos terminado')
    expect(within(panel()).getByText('master')).toBeInTheDocument()
    expect(within(panel()).getByText(/por Compañera de clase/)).toBeInTheDocument()
    const urls = falso.mock.calls.map(([url]) => url)
    expect(urls).toContain('https://api.github.com/repos/Ikeer3/hundirFlota')
    expect(urls).toContain(
      'https://api.github.com/repos/Ikeer3/hundirFlota/commits?per_page=100',
    )
  })

  it('«Ver en GitHub» apunta al repositorio elegido', async () => {
    simularVarios({ portfolio: PORTFOLIO, hundirFlota: FLOTA })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('feat: portfolio')
    await usuario.selectOptions(selector(), 'hundirFlota')
    await within(panel()).findByText('Disparos terminado')
    expect(within(panel()).getByRole('link', { name: /ver en github/i })).toHaveAttribute(
      'href',
      'https://github.com/Ikeer3/hundirFlota',
    )
  })

  it('el autor del portfolio también se muestra', async () => {
    simularVarios({ portfolio: PORTFOLIO })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    expect(await within(panel()).findByText(/por Iker Santos/)).toBeInTheDocument()
  })

  it('si falla un repositorio sin instantánea, dice que no hay datos y no enseña los del portfolio', async () => {
    simularVarios({ portfolio: PORTFOLIO, hundirFlota: 404 })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('feat: portfolio')
    await usuario.selectOptions(selector(), 'hundirFlota')
    await within(panel()).findByText('No se encuentra el repositorio, o es privado.')
    expect(
      within(panel()).getByText('No hay datos que mostrar de este repositorio.'),
    ).toBeInTheDocument()
    expect(within(panel()).queryByText('feat: portfolio')).not.toBeInTheDocument()
    expect(
      within(panel()).queryByText('docs: cerrar fase 6 en PROGRESS.md'),
    ).not.toBeInTheDocument()
    expect(
      within(panel()).getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument()
  })

  it('el portfolio sigue teniendo su instantánea de respaldo si falla', async () => {
    simularVarios({ portfolio: 500 })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('No se ha podido contactar con GitHub.')
    expect(
      within(panel()).getByText('docs: cerrar fase 6 en PROGRESS.md'),
    ).toBeInTheDocument()
  })

  it('cada repositorio se guarda en la caché por separado: volver a uno ya visto no consulta', async () => {
    const falso = simularVarios({ portfolio: PORTFOLIO, hundirFlota: FLOTA })
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('feat: portfolio')
    await usuario.selectOptions(selector(), 'hundirFlota')
    await within(panel()).findByText('Disparos terminado')
    expect(falso).toHaveBeenCalledTimes(4)
    await usuario.selectOptions(selector(), 'portfolio')
    await within(panel()).findByText('Datos guardados hace menos de 10 minutos')
    expect(within(panel()).getByText('feat: portfolio')).toBeInTheDocument()
    expect(falso).toHaveBeenCalledTimes(4)
  })

  it('una respuesta lenta de un repositorio anterior no pisa la del que se eligió después', async () => {
    let soltarFlota: () => void = () => {}
    const lenta = new Promise<void>((resolver) => (soltarFlota = resolver))
    simularVarios(
      { portfolio: PORTFOLIO, hundirFlota: FLOTA, competicionCochesDAM: COCHES },
      { hundirFlota: lenta },
    )
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await within(panel()).findByText('feat: portfolio')
    await usuario.selectOptions(selector(), 'hundirFlota') // su respuesta tarda
    await usuario.selectOptions(selector(), 'competicionCochesDAM') // esta llega enseguida
    await within(panel()).findByText('Carreras listas')
    await act(async () => soltarFlota())
    expect(within(panel()).getByText('Carreras listas')).toBeInTheDocument()
    expect(within(panel()).queryByText('Disparos terminado')).not.toBeInTheDocument()
  })

  it('«Reintentar» consulta de nuevo el repositorio que está elegido', async () => {
    let falla = true
    const falso = vi.fn(async (url: string) => {
      if (falla) return new Response('{}', { status: 500 })
      return url.includes('/commits')
        ? new Response(
            JSON.stringify([
              {
                html_url: 'u',
                commit: {
                  message: 'ya va',
                  author: { name: 'Yo' },
                  committer: { date: haceHoras(1) },
                },
              },
            ]),
          )
        : new Response(JSON.stringify({ default_branch: 'main' }))
    })
    vi.stubGlobal('fetch', falso)
    const usuario = userEvent.setup()
    render(<App />)
    await usuario.click(boton())
    await usuario.selectOptions(selector(), 'moodboardGrid')
    await within(panel()).findByText('No hay datos que mostrar de este repositorio.')
    falla = false
    await usuario.click(within(panel()).getByRole('button', { name: 'Reintentar' }))
    await within(panel()).findByText('ya va')
    expect(
      falso.mock.calls.some(([url]) => String(url).includes('moodboardGrid/commits')),
    ).toBe(true)
  })
})
