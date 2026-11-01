const MARCAS = /[\u0300-\u036f]/g

// Minúsculas y sin tildes, para buscar «sobre mi» y encontrar «Sobre mí»
export function normalize(texto: string): string {
  return texto.normalize('NFD').replace(MARCAS, '').toLowerCase().trim()
}

export interface TextoNormalizado {
  norm: string // texto en minúsculas y sin tildes
  inicios: number[] // inicios[i]: dónde empieza, en el texto original, el carácter i de `norm`
  finales: number[] // finales[i]: dónde termina ese mismo carácter en el original
}

// Normaliza conservando de dónde viene cada carácter, para poder resaltar la coincidencia
// en el texto original aunque la normalización cambie su longitud.
export function normalizeWithMap(texto: string): TextoNormalizado {
  let norm = ''
  const inicios: number[] = []
  const finales: number[] = []
  let posicion = 0
  for (const caracter of texto) {
    const base = caracter.normalize('NFD').replace(MARCAS, '').toLowerCase()
    // Una marca combinada suelta (tilde aparte) no aporta letras: se suma a la letra anterior
    if (base.length === 0 && finales.length > 0) {
      finales[finales.length - 1] = posicion + caracter.length
    }
    for (const unidad of base) {
      norm += unidad
      inicios.push(posicion)
      finales.push(posicion + caracter.length)
    }
    posicion += caracter.length
  }
  return { norm, inicios, finales }
}
