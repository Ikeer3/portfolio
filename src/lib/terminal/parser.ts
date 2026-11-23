import type { LineaParseada } from './types'

// Divide una línea en palabras. Las comillas simples o dobles agrupan palabras con espacios
// ("hola mundo" es un solo argumento); una comilla sin cerrar agrupa hasta el final de la línea.
export function tokenize(linea: string): string[] {
  const tokens: string[] = []
  let actual = ''
  let comilla: '"' | "'" | null = null
  let hayToken = false

  for (const caracter of linea) {
    if (comilla) {
      if (caracter === comilla) comilla = null
      else actual += caracter
    } else if (caracter === '"' || caracter === "'") {
      comilla = caracter
      hayToken = true // unas comillas vacías ("") también son un argumento
    } else if (/\s/.test(caracter)) {
      if (hayToken || actual !== '') tokens.push(actual)
      actual = ''
      hayToken = false
    } else {
      actual += caracter
      hayToken = true
    }
  }
  if (hayToken || actual !== '') tokens.push(actual)
  return tokens
}

// «  Theme  dark » -> {nombre: 'theme', args: ['dark']}. Una línea vacía no es un comando.
export function parseLine(linea: string): LineaParseada | null {
  const [nombre, ...args] = tokenize(linea)
  if (nombre === undefined || nombre === '') return null
  return { nombre: nombre.toLowerCase(), args }
}
