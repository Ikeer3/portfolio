import { getContent, getUi } from '@/content'
import { COMANDOS } from './commands'
import { parseLine } from './parser'
import type { ComandoTerminal, ContextoComando, ResultadoComando } from './types'

// Distancia de edición entre dos palabras (para sugerir «help» si se escribe «hepl»)
export function distancia(a: string, b: string): number {
  const fila = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let anterior = fila[0] ?? 0
    fila[0] = i
    for (let j = 1; j <= b.length; j++) {
      const arriba = fila[j] ?? 0
      fila[j] = Math.min(
        arriba + 1,
        (fila[j - 1] ?? 0) + 1,
        anterior + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
      anterior = arriba
    }
  }
  return fila[b.length] ?? 0
}

export function findCommand(nombre: string): ComandoTerminal | undefined {
  return COMANDOS.find(
    (comando) => comando.nombre === nombre || comando.alias?.includes(nombre),
  )
}

// El comando conocido más parecido (a una o dos letras de distancia), si lo hay
export function suggestCommand(nombre: string): string | null {
  let mejor: { nombre: string; distancia: number } | null = null
  for (const comando of COMANDOS) {
    for (const candidato of [comando.nombre, ...(comando.alias ?? [])]) {
      const d = distancia(nombre, candidato)
      if (d <= 2 && (!mejor || d < mejor.distancia))
        mejor = { nombre: comando.nombre, distancia: d }
    }
  }
  return mejor?.nombre ?? null
}

// Ejecuta una línea escrita en la terminal. Nunca lanza: un fallo de un comando se convierte en
// un mensaje de error, y un comando desconocido, en una ayuda amable.
export async function runLine(
  linea: string,
  base: Omit<ContextoComando, 'args' | 'comandos'> = {
    ui: getUi(),
    contenido: getContent(),
  },
): Promise<ResultadoComando> {
  const parseada = parseLine(linea)
  if (!parseada) return { salida: [] }
  const contexto = { ...base, comandos: COMANDOS }

  const comando = findCommand(parseada.nombre)
  if (!comando) {
    const sugerencia = suggestCommand(parseada.nombre)
    return {
      salida: [
        { texto: contexto.ui.terminal.unknown(parseada.nombre), tono: 'error' },
        ...(sugerencia
          ? [
              {
                texto: contexto.ui.terminal.didYouMean(sugerencia),
                tono: 'tenue' as const,
              },
            ]
          : []),
        { texto: contexto.ui.terminal.hint, tono: 'tenue' },
      ],
    }
  }

  try {
    return await comando.ejecutar({ ...contexto, args: parseada.args })
  } catch {
    return {
      salida: [{ texto: contexto.ui.terminal.unknown(parseada.nombre), tono: 'error' }],
    }
  }
}
