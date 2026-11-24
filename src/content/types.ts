import type { FileId } from './files'
import type { CommandId } from '@/lib/commands/definitions'
import type { MenuId } from '@/lib/menus'
import type { ShortcutId } from '@/lib/shortcuts/definitions'
import type { CausaFallo } from '@/lib/github/types'

// Todos los textos de la interfaz. Cada idioma implementa esta misma forma,
// así TypeScript avisa si falta alguna traducción.
export interface UiStrings {
  soon: string
  common: { newTab: string }
  titleBar: {
    searchLabel: string
    windowLabel: string
    close: string
    minimize: string
    fullscreen: string
    exitFullscreen: string
    restore: string
    // Mensajes que aparecen junto a los botones al intentar cerrar el portfolio
    closeJokes: readonly string[]
  }
  menuBar: {
    label: string
    titles: Record<MenuId, string>
    recent: string
    noRecent: string
  }
  activityBar: {
    label: string
    explorer: string
    search: string
    sourceControl: string
    downloadCv: string
    assistant: string
    settings: string
  }
  sidebar: {
    landmarkLabel: string
    explorerTitle: string
    searchTitle: string
    assistantButton: string
    branchLabel: string
    foldersLabel: string
  }
  tabs: { listLabel: string; close: (nombre: string) => string }
  breadcrumbs: { label: string }
  editor: { emptyTitle: string; emptyHint: string }
  statusBar: {
    warnings: (cantidad: number) => string
    changeTheme: (actual: string) => string
    themePickerTitle: string
    language: string
    previewLanguage: string
  }
  terminal: {
    welcome: readonly string[]
    unknown: (comando: string) => string
    didYouMean: (sugerencia: string) => string
    hint: string
    // Descripción de cada comando para «help» (una por comando registrado)
    comandos: Record<string, string>
    help: { title: string; tips: readonly string[] }
    cv: { downloading: (archivo: string) => string }
    theme: {
      current: (nombre: string) => string
      available: string
      changed: (nombre: string) => string
      unknown: (valor: string) => string
      usage: string
    }
    open: {
      opened: (nombre: string) => string
      usage: string
      unknown: (valor: string) => string
      available: string
    }
    cat: { usage: string; unknown: (valor: string) => string }
    play: { soon: string; usage: string; unknownGame: (valor: string) => string }
  }
  sourceControl: {
    title: string
    close: string
    loading: string
    repository: string
    branch: string
    lastCommit: string
    commitBy: (autor: string) => string
    noData: string
    recentCommits: string
    recentValue: (cantidad: number, limitado: boolean) => string
    justNow: string
    viewOnGithub: string
    retry: string
    origin: { github: string; cache: string; fallback: (fecha: string) => string }
    failures: Record<CausaFallo, string>
  }
  search: {
    label: string
    placeholder: string
    clear: string
    minChars: string
    summary: (total: number, archivos: number) => string
    none: (consulta: string) => string
    resultsLabel: string
    showMore: (cantidad: number) => string
    showLess: string
  }
  palette: {
    title: string
    placeholder: string
    commandsSection: string
    filesSection: string
    noResults: (consulta: string) => string
    results: (cantidad: number) => string
    soon: string
    unavailable: string
    hint: string
  }
  shortcutsDialog: {
    title: string
    description: string
    close: string
    names: Record<ShortcutId, string>
    terminalKeyNote: string
    soon: string
  }
  aboutDialog: {
    title: string
    text: string
    location: string
    repository: string
    close: string
  }
  settings: {
    title: string
    themes: string
    quickActions: string
    shortcuts: string
    close: string
  }
  commands: Record<CommandId, string>
  // Palabras alternativas con las que también se encuentra cada comando en la paleta
  commandKeywords: Partial<Record<CommandId, string>>
  toasts: {
    regionLabel: string
    emailCopied: string
    zenOn: string
    emailCopyFailed: (correo: string) => string
    themeChanged: (nombre: string) => string
    fullscreenUnavailable: string
    zoom: (porcentaje: number) => string
  }
  pages: {
    home: {
      rolesLabel: string
      statsLabel: string
      linksLabel: string
      projects: string
      about: string
      contact: string
    }
    about: { educationTitle: string; fullPath: string }
    skills: { intro: string; levelsLabel: string }
    experience: { intro: string; viewCertificate: string; issuedOn: string }
    certificate: {
      toolbarLabel: string
      download: string
      openPdf: string
      verify: string
      code: string
      zoomIn: string
      zoomOut: string
    }
    contact: {
      intro: string
      cardsLabel: string
      formTitle: string
      labels: Record<'nombre' | 'correo' | 'asunto' | 'mensaje', string>
      submit: string
      errors: Record<'required' | 'email' | 'tooShort', string>
      soon: (correo: string) => string
    }
    readme: { fileLabel: string; about: string; stack: string; contact: string }
    projects: {
      intro: string
      role: string
      technologies: string
      showPreview: string
      openInNewTab: string
      previewNote: string
      browserLabel: string
    }
  }
  // Texto de la línea de comentario con la que empieza cada archivo
  fileComments: Record<FileId, string>
  // Titular grande de cada archivo (el de home lleva el nombre completo)
  pageTitles: Record<FileId, string>
}
