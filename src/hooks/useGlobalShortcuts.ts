import { useEffect } from 'react'
import { COMMAND_IDS, COMMANDS, runCommand } from '@/lib/commands/definitions'
import { isMac } from '@/lib/platform'
import { matchesShortcut, SHORTCUTS } from '@/lib/shortcuts/definitions'
import { useOverlayStore } from '@/store/overlays'

// Escucha los atajos globales y lanza el comando asociado.
// Solo se cancela la acción por defecto del navegador si el comando existe y se ejecuta:
// un atajo cuya función aún no está disponible (terminal, asistente) deja al navegador su comportamiento.
export function useGlobalShortcuts(): void {
  useEffect(() => {
    const mac = isMac()
    const alPulsar = (evento: KeyboardEvent) => {
      for (const atajo of SHORTCUTS) {
        if (!atajo.global || !matchesShortcut(evento, atajo, mac)) continue
        const id = COMMAND_IDS.find((candidato) => COMMANDS[candidato].atajo === atajo.id)
        if (!id) return
        const comando = COMMANDS[id]
        if (!comando.disponible || comando.habilitado?.() === false) return
        // Con un panel modal abierto solo la paleta responde; el resto actuaría «por detrás»
        const hayPanel = useOverlayStore.getState().open !== null
        if (hayPanel && atajo.id !== 'palette') return
        evento.preventDefault()
        void runCommand(id)
        return
      }
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [])
}
