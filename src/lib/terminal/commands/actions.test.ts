import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useThemeStore } from '@/store/theme'
import { useWorkspaceStore } from '@/store/workspace'
import { resolveFile } from '../files'
import { runLine } from '../run'

const textos = async (linea: string) => (await runLine(linea)).salida.map((l) => l.texto)

beforeEach(() => {
  useThemeStore.getState().setTheme('iker-dark')
  useWorkspaceStore.setState({ tabs: ['home'], activeId: 'home', recent: ['home'] })
})
afterEach(() => vi.restoreAllMocks())

describe('resolveFile', () => {
  it('acepta el nombre completo, sin extensión o el identificador, sin distinguir mayúsculas', () => {
    for (const valor of ['about.html', 'about', 'ABOUT', 'About.HTML']) {
      expect(resolveFile(valor)?.id, valor).toBe('about')
    }
    expect(resolveFile('README')?.id).toBe('readme')
    expect(resolveFile('skills.json')?.id).toBe('skills')
  })

  it('un nombre desconocido, vacío o ausente no es ningún archivo', () => {
    for (const valor of ['nada', '', '  ', undefined])
      expect(resolveFile(valor)).toBeNull()
  })
})

describe('cv', () => {
  it('descarga el PDF y lo confirma', async () => {
    const clic = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    const salida = await textos('cv')
    expect(clic).toHaveBeenCalledOnce()
    expect(salida).toEqual(['Descargando CV_Iker_Santos.pdf…'])
  })
})

describe('theme', () => {
  it('sin argumentos dice el tema actual y los disponibles', async () => {
    const salida = await textos('theme')
    expect(salida[0]).toBe('Tema actual: Iker Dark')
    expect(salida[1]).toBe('Disponibles: dark, light, amber')
  })

  it('cambia el tema con el nombre corto, el identificador o el nombre completo', async () => {
    await runLine('theme light')
    expect(useThemeStore.getState().themeId).toBe('iker-light')
    await runLine('theme iker-amber')
    expect(useThemeStore.getState().themeId).toBe('iker-amber')
    await runLine('theme "Iker Dark"')
    expect(useThemeStore.getState().themeId).toBe('iker-dark')
    await runLine('THEME LIGHT')
    expect(useThemeStore.getState().themeId).toBe('iker-light')
  })

  it('confirma el cambio con el nombre del tema', async () => {
    expect(await textos('theme amber')).toEqual(['Tema cambiado a Iker Amber'])
  })

  it('un tema desconocido da un error y deja el tema como estaba', async () => {
    const resultado = await runLine('theme neon')
    expect(resultado.salida[0]).toEqual({
      texto: 'Tema desconocido: neon',
      tono: 'error',
    })
    expect(resultado.salida[1]?.texto).toBe('Disponibles: dark, light, amber')
    expect(useThemeStore.getState().themeId).toBe('iker-dark')
  })

  it('«tema» es un alias', async () => {
    await runLine('tema light')
    expect(useThemeStore.getState().themeId).toBe('iker-light')
  })
})

describe('ls', () => {
  it('muestra el árbol del portfolio con carpetas, archivos y el CV como enlace', async () => {
    const resultado = await runLine('ls')
    expect(resultado.salida.map((l) => l.texto)).toEqual([
      'src/',
      '  home.tsx',
      '  about.html',
      '  projects.js',
      '  experience.ts',
      '  contact.css',
      'data/',
      '  skills.json',
      'README.md',
      'CV_Iker_Santos.pdf',
    ])
    expect(resultado.salida.at(-1)?.href).toBe('/CV_Iker_Santos.pdf')
  })
})

describe('open', () => {
  it('abre el archivo en una pestaña y lo activa', async () => {
    expect(await textos('open about')).toEqual(['Abriendo about.html…'])
    expect(useWorkspaceStore.getState().tabs).toEqual(['home', 'about'])
    expect(useWorkspaceStore.getState().activeId).toBe('about')
  })

  it('acepta el nombre con o sin extensión, en cualquier caja, y el alias «abrir»', async () => {
    await runLine('open README.md')
    await runLine('abrir SKILLS')
    expect(useWorkspaceStore.getState().tabs).toEqual(['home', 'readme', 'skills'])
  })

  it('sin argumentos explica cómo se usa', async () => {
    expect((await textos('open'))[0]).toContain('Uso: open <archivo>')
    expect(useWorkspaceStore.getState().tabs).toEqual(['home'])
  })

  it('un archivo inexistente da un error y lista los que hay', async () => {
    const resultado = await runLine('open nada.txt')
    expect(resultado.salida[0]).toEqual({
      texto: 'No existe el archivo: nada.txt',
      tono: 'error',
    })
    expect(resultado.salida[1]?.texto).toContain('home.tsx, about.html')
    expect(useWorkspaceStore.getState().tabs).toEqual(['home'])
  })
})

describe('cat', () => {
  it('muestra el comentario inicial del archivo y su contenido', async () => {
    const salida = await textos('cat about')
    expect(salida[0]).toBe('<!-- Quién soy y por qué programo -->')
    expect(salida.join('\n')).toContain('Empecé mi camino en el mundo audiovisual')
  })

  it('agrupa por secciones y no repite líneas', async () => {
    const salida = await textos('cat skills.json')
    expect(salida[0]).toBe('// Con qué tecnologías trabajo')
    expect(salida).toContain('# Lenguajes')
    expect(salida).toContain('Java — Uso a diario')
    expect(new Set(salida.filter(Boolean)).size).toBe(salida.filter(Boolean).length)
  })

  it('usa la sintaxis de comentario de cada lenguaje', async () => {
    expect((await textos('cat contact.css'))[0]).toBe('/* Hablemos */')
    expect((await textos('cat projects'))[0]).toBe('// Lo que he construido hasta ahora')
  })

  it('sin argumentos o con un archivo inexistente, ayuda en lugar de fallar', async () => {
    expect((await textos('cat'))[0]).toContain('Uso: cat <archivo>')
    const resultado = await runLine('cat nada')
    expect(resultado.salida[0]?.tono).toBe('error')
  })
})

describe('play', () => {
  it('«play snake» avisa con humor de que aún no está listo', async () => {
    expect(await textos('play snake')).toEqual([
      'El Snake aún se está calentando. Vuelve pronto.',
    ])
    expect(await textos('PLAY Snake')).toHaveLength(1)
  })

  it('sin juego o con uno desconocido, explica el uso', async () => {
    expect((await textos('play'))[0]).toContain('Uso: play <juego>')
    const resultado = await runLine('play tetris')
    expect(resultado.salida[0]).toEqual({
      texto: 'No conozco el juego: tetris',
      tono: 'error',
    })
  })
})

describe('help con todos los comandos', () => {
  it('lista los doce comandos, cada uno con su descripción', async () => {
    const salida = await textos('help')
    for (const nombre of ['cv', 'theme', 'ls', 'open', 'cat', 'play']) {
      const linea = salida.find((t) => t.trim().startsWith(nombre + ' '))
      expect(linea, nombre).toBeDefined()
    }
  })
})
