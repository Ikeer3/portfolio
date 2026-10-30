import { useOverlayStore } from '@/store/overlays'
import { AboutDialog } from './AboutDialog'
import { CommandPalette } from './CommandPalette'
import { ShortcutsDialog } from './ShortcutsDialog'

// Todos los paneles superpuestos de la aplicación; solo uno puede estar abierto a la vez
export function Overlays() {
  const abierto = useOverlayStore((estado) => estado.open)
  return (
    <>
      <CommandPalette />
      {abierto === 'shortcuts' && <ShortcutsDialog />}
      {abierto === 'about' && <AboutDialog />}
    </>
  )
}
