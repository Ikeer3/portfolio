import { useThemeStore } from '@/store/theme'
import { getTheme, THEMES, type Theme } from '@/themes'
import { normalize } from '@/lib/text'
import type { ComandoTerminal } from '../types'

// «dark», «iker-dark» y «Iker Dark» (entre comillas) valen para el mismo tema
const corto = (tema: Theme) => tema.id.replace('iker-', '')
const buscar = (valor: string): Theme | undefined => {
  const buscado = normalize(valor)
  return THEMES.find(
    (tema) =>
      buscado === corto(tema) ||
      buscado === tema.id ||
      buscado === normalize(tema.nombre),
  )
}

export const theme: ComandoTerminal = {
  nombre: 'theme',
  alias: ['tema'],
  argumentos: () => THEMES.map(corto),
  ejecutar: ({ args, ui }) => {
    const textos = ui.terminal.theme
    const [valor] = args
    if (valor === undefined) {
      const actual = getTheme(useThemeStore.getState().themeId)
      return {
        salida: [
          { texto: textos.current(actual.nombre) },
          { texto: `${textos.available} ${THEMES.map(corto).join(', ')}`, tono: 'tenue' },
          { texto: textos.usage, tono: 'tenue' },
        ],
      }
    }
    const tema = buscar(valor)
    if (!tema) {
      return {
        salida: [
          { texto: textos.unknown(valor), tono: 'error' },
          { texto: `${textos.available} ${THEMES.map(corto).join(', ')}`, tono: 'tenue' },
        ],
      }
    }
    useThemeStore.getState().setTheme(tema.id)
    return { salida: [{ texto: textos.changed(tema.nombre), tono: 'exito' }] }
  },
}
