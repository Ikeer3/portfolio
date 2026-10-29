// Minúsculas y sin tildes, para buscar «sobre mi» y encontrar «Sobre mí»
export function normalize(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}
