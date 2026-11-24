export const MAX_HISTORIAL = 100

// Historial de la terminal con navegación ↑/↓. Es un valor inmutable: cada operación devuelve
// uno nuevo, lo que lo hace fácil de probar y de guardar en el estado.
export interface Historial {
  entradas: readonly string[] // de la más antigua a la más reciente
  // Posición al navegar; null = no se está navegando (se ve lo que se está escribiendo)
  indice: number | null
  borrador: string // lo que se estaba escribiendo al empezar a navegar
}

export const HISTORIAL_VACIO: Historial = { entradas: [], indice: null, borrador: '' }

// Guarda una línea ejecutada. No guarda vacías ni repite la misma dos veces seguidas, y vuelve
// a «no navegando».
export function registrar(historial: Historial, linea: string): Historial {
  const limpia = linea.trim()
  const ultima = historial.entradas[historial.entradas.length - 1]
  const entradas =
    limpia === '' || limpia === ultima
      ? historial.entradas
      : [...historial.entradas, limpia].slice(-MAX_HISTORIAL)
  return { entradas, indice: null, borrador: '' }
}

export interface Navegacion {
  historial: Historial
  texto: string // lo que debe mostrar el campo de entrada
}

// ↑: pasa a la entrada anterior. La primera vez guarda lo que se estaba escribiendo.
export function anterior(historial: Historial, actual: string): Navegacion {
  if (historial.entradas.length === 0) return { historial, texto: actual }
  const borrador = historial.indice === null ? actual : historial.borrador
  const indice =
    historial.indice === null
      ? historial.entradas.length - 1
      : Math.max(0, historial.indice - 1)
  return {
    historial: { ...historial, indice, borrador },
    texto: historial.entradas[indice] ?? actual,
  }
}

// ↓: pasa a la entrada siguiente; tras la última, recupera lo que se estaba escribiendo.
export function siguiente(historial: Historial, actual: string): Navegacion {
  if (historial.indice === null) return { historial, texto: actual }
  if (historial.indice >= historial.entradas.length - 1) {
    return {
      historial: { ...historial, indice: null, borrador: '' },
      texto: historial.borrador,
    }
  }
  const indice = historial.indice + 1
  return {
    historial: { ...historial, indice },
    texto: historial.entradas[indice] ?? actual,
  }
}
