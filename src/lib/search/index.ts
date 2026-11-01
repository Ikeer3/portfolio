import type { PortfolioContent, RichText, UiStrings } from '@/content'
import type { FileId } from '@/content/files'

// Un fragmento buscable del portfolio. El índice se construye a partir de los DATOS de
// contenido, no del DOM, y `ancla` es el id del elemento de la página al que llevar al usuario.
export interface SearchEntry {
  id: string
  fileId: FileId
  ancla: string
  seccion: string | null // etiqueta que se muestra sobre el fragmento (categoría, grupo...)
  texto: string
}

const aTexto = (rico: RichText): string =>
  rico.map((tramo) => (typeof tramo === 'string' ? tramo : tramo.resaltado)).join('')

export function buildSearchIndex(
  contenido: PortfolioContent,
  ui: UiStrings,
): SearchEntry[] {
  const { profile, links, projects, skills, experience } = contenido
  const entradas: SearchEntry[] = []
  const anadir = (
    fileId: FileId,
    ancla: string,
    texto: string,
    seccion: string | null = null,
  ) =>
    entradas.push({ id: `${fileId}:${entradas.length}`, fileId, ancla, seccion, texto })

  // Título de cada página
  anadir('home', 'home-titulo', `${profile.nombre} ${profile.apellido}`)
  for (const id of ['about', 'projects', 'skills', 'experience', 'contact'] as const) {
    anadir(id, `${id}-titulo`, ui.pageTitles[id])
  }

  // home
  anadir('home', 'home-roles', profile.roles.join(' · '), ui.pages.home.rolesLabel)
  for (const eslogan of profile.eslogans) anadir('home', 'home-eslogan', eslogan)
  anadir('home', 'home-intro', aTexto(profile.introduccion))
  for (const dato of profile.estadisticas) {
    anadir(
      'home',
      'home-estadisticas',
      `${dato.valor} ${dato.etiqueta}`,
      ui.pages.home.statsLabel,
    )
  }
  for (const enlace of links) {
    anadir(
      'home',
      'home-enlaces',
      `${enlace.etiqueta}: ${enlace.valor}`,
      ui.pages.home.linksLabel,
    )
  }

  // about
  profile.presentacion.forEach((parrafo, i) =>
    anadir('about', `about-presentacion-${i}`, parrafo),
  )
  for (const item of profile.enfoqueActual.items) {
    anadir('about', 'about-enfoque', item, profile.enfoqueActual.titulo)
  }
  const dam = experience.hitos.find((hito) => hito.id === 'dam')
  if (dam)
    anadir(
      'about',
      'about-formacion',
      `${dam.titulo}, ${dam.lugar}`,
      ui.pages.about.educationTitle,
    )

  // projects
  for (const proyecto of projects) {
    const texto = [
      proyecto.titulo,
      proyecto.subtitulo,
      proyecto.descripcion,
      proyecto.rol,
      proyecto.tecnologias.join(', '),
    ]
      .filter(Boolean)
      .join(' — ')
    anadir('projects', `proyecto-${proyecto.id}`, texto, proyecto.categoria)
  }

  // skills
  for (const categoria of [...skills.principales, ...skills.complementarias]) {
    for (const habilidad of categoria.habilidades) {
      anadir(
        'skills',
        `habilidades-${categoria.id}`,
        `${habilidad.nombre} — ${skills.niveles[habilidad.nivel]}`,
        categoria.titulo,
      )
    }
  }

  // experience
  for (const hito of experience.hitos) {
    anadir(
      'experience',
      `hito-${hito.id}`,
      [hito.titulo, hito.lugar, ...hito.detalles].join(' — '),
      experience.grupos[hito.tipo],
    )
  }
  for (const certificacion of experience.certificaciones) {
    anadir(
      'experience',
      `certificacion-${certificacion.id}`,
      `${certificacion.nombre} — ${certificacion.entidad}`,
      experience.certificacionesTitulo,
    )
  }

  // contact
  anadir('contact', 'contacto-intro', ui.pages.contact.intro)
  for (const enlace of links) {
    anadir(
      'contact',
      'contacto-enlaces',
      `${enlace.etiqueta}: ${enlace.valor}`,
      ui.pages.contact.cardsLabel,
    )
  }
  anadir('contact', 'contacto-formulario', ui.pages.contact.formTitle)

  // readme (el resto de su contenido repite «Sobre mí», «Habilidades» y «Contacto»)
  anadir('readme', 'readme-contenido', profile.titularReadme)
  anadir('readme', 'readme-contenido', profile.ubicacion)

  return entradas
}
