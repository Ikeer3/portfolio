import { describe, expect, it } from 'vitest'
import { getContent } from '@/content'
import { runLine } from '../run'

const contenido = getContent()
const salida = async (linea: string) => (await runLine(linea)).salida

describe('about', () => {
  it('presenta a Iker, sus roles y su presentación', async () => {
    const lineas = await salida('about')
    expect(lineas[0]?.texto).toBe('Iker Santos')
    expect(lineas[1]?.texto).toContain('Estudiante de DAM')
    const todo = lineas.map((l) => l.texto).join('\n')
    expect(todo).toContain('Empecé mi camino en el mundo audiovisual')
  })

  it('«whoami» es un alias', async () => {
    expect((await salida('whoami'))[0]?.texto).toBe('Iker Santos')
  })
})

describe('skills', () => {
  it('muestra una línea por categoría con el nivel de cada tecnología, igual que la página', async () => {
    const lineas = await salida('skills')
    const total =
      contenido.skills.principales.length + contenido.skills.complementarias.length
    expect(lineas).toHaveLength(total)
    const todo = lineas.map((l) => l.texto).join('\n')
    expect(todo).toContain('Lenguajes: Java (uso a diario), Python (aprendiendo)')
    expect(todo).toContain(
      'Bases de datos: MySQL (uso a diario), PostgreSQL (aprendiendo)',
    )
    expect(todo).toContain('Adobe Photoshop (con soltura)')
  })

  it('no menciona las tecnologías con las que está hecho el portfolio', async () => {
    const todo = (await salida('skills')).map((l) => l.texto).join('\n')
    expect(todo).not.toMatch(/\b(Vite|Tailwind|Zustand|Vitest)\b/)
  })
})

describe('projects', () => {
  it('lista cada proyecto con su descripción, su parte y sus enlaces', async () => {
    const lineas = await salida('projects')
    const todo = lineas.map((l) => l.texto).join('\n')
    for (const proyecto of contenido.projects) expect(todo).toContain(proyecto.titulo)
    expect(todo).toContain('Mi parte: la clase Disparos.')
  })

  it('los enlaces son enlaces de verdad, con su dirección', async () => {
    const enlaces = (await salida('projects')).filter((l) => l.href)
    expect(enlaces.length).toBeGreaterThanOrEqual(6)
    for (const enlace of enlaces) expect(enlace.href).toMatch(/^https:\/\//)
    expect(enlaces.some((l) => l.href === 'https://github.com/Ikeer3/hundirFlota')).toBe(
      true,
    )
  })

  it('«proyectos» es un alias', async () => {
    expect((await salida('proyectos')).length).toBeGreaterThan(5)
  })
})

describe('contact', () => {
  it('lista todos los enlaces del array único, con su dirección', async () => {
    const lineas = await salida('contact')
    expect(lineas).toHaveLength(contenido.links.length)
    expect(lineas.find((l) => l.texto.startsWith('GitHub'))?.href).toBe(
      'https://github.com/Ikeer3',
    )
    expect(lineas.find((l) => l.texto.startsWith('Correo'))?.href).toBe(
      'mailto:ikersantosinsua@gmail.com',
    )
  })
})

describe('help con los comandos de contenido', () => {
  it('explica cada comando registrado, ninguno sin descripción', async () => {
    const todo = (await salida('help')).map((l) => l.texto)
    for (const nombre of ['about', 'skills', 'projects', 'contact', 'clear']) {
      const linea = todo.find((t) => t.trim().startsWith(nombre))
      expect(linea, nombre).toBeDefined()
      expect(linea!.trim().length, nombre).toBeGreaterThan(nombre.length + 3)
    }
  })
})
