const MINUTO = 60
const HORA = 60 * MINUTO
const DIA = 24 * HORA
const MES = 30 * DIA
const ANIO = 365 * DIA

const formato = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

// «hace 2 horas», «ayer», «hace 3 semanas»... a partir de una fecha ISO. Si la fecha no es válida
// o está en el futuro por un desajuste de relojes, se trata como «ahora».
export function formatRelative(
  fechaIso: string,
  ahora: Date,
  ahoraMismo: string,
): string {
  const instante = Date.parse(fechaIso)
  if (Number.isNaN(instante)) return ahoraMismo
  const segundos = Math.round((ahora.getTime() - instante) / 1000)
  if (segundos < 45) return ahoraMismo
  if (segundos < HORA)
    return formato.format(-Math.max(1, Math.round(segundos / MINUTO)), 'minute')
  if (segundos < DIA) return formato.format(-Math.round(segundos / HORA), 'hour')
  if (segundos < 7 * DIA) return formato.format(-Math.round(segundos / DIA), 'day')
  if (segundos < MES) return formato.format(-Math.round(segundos / (7 * DIA)), 'week')
  if (segundos < ANIO) return formato.format(-Math.round(segundos / MES), 'month')
  return formato.format(-Math.round(segundos / ANIO), 'year')
}

// «2 de noviembre de 2026, 07:47»: para el atributo title y los lectores de pantalla
export function formatFullDate(fechaIso: string): string {
  const fecha = new Date(fechaIso)
  if (Number.isNaN(fecha.getTime())) return fechaIso
  return new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' }).format(
    fecha,
  )
}
