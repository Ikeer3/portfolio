import type { PortfolioContent, UiStrings } from '@/content'

// Una línea de salida de la terminal. Si lleva `href`, se pinta como enlace.
export interface LineaSalida {
  texto: string
  tono?: 'normal' | 'error' | 'tenue' | 'exito'
  href?: string
}

export interface ResultadoComando {
  salida: readonly LineaSalida[]
  limpiar?: boolean // true = vaciar la pantalla de la terminal (comando «clear»)
}

export interface ContextoComando {
  args: readonly string[]
  ui: UiStrings
  contenido: PortfolioContent
  // Todos los comandos registrados (para «help» y el autocompletado), sin que los módulos se importen entre sí
  comandos: readonly ComandoTerminal[]
}

// Cada comando es un módulo independiente (src/lib/terminal/commands/<nombre>.ts) que exporta un
// objeto con esta forma y se registra en commands/index.ts. Su descripción vive en ui.terminal.
export interface ComandoTerminal {
  nombre: string
  alias?: readonly string[]
  // Candidatos para autocompletar el argumento que se está escribiendo
  argumentos?: (ctx: Omit<ContextoComando, 'args' | 'comandos'>) => readonly string[]
  ejecutar: (ctx: ContextoComando) => ResultadoComando | Promise<ResultadoComando>
}

export interface LineaParseada {
  nombre: string // en minúsculas, para buscar el comando sin distinguir mayúsculas
  args: string[]
}
