import { useEffect } from 'react'
import { ActivityBar } from '@/components/ActivityBar'
import { EditorArea } from '@/components/EditorArea'
import { MenuBar } from '@/components/MenuBar'
import { Overlays } from '@/components/Overlays'
import { Sidebar } from '@/components/Sidebar'
import { StatusBar } from '@/components/StatusBar'
import { TitleBar } from '@/components/TitleBar'
import { Toast } from '@/components/Toast'
import { useFullscreenSync } from '@/hooks/useFullscreenSync'
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts'
import { useZenEscape } from '@/hooks/useZenEscape'
import { useOverlayStore } from '@/store/overlays'
import { useViewStore } from '@/store/view'
import { useWorkspaceStore } from '@/store/workspace'

export default function App() {
  const sidebarVisible = useWorkspaceStore((estado) => estado.sidebarVisible)
  useGlobalShortcuts()
  useFullscreenSync()
  useZenEscape()
  // En modo zen se ocultan las barras de menús, actividad y lateral; su estado se conserva
  const zen = useViewStore((estado) => estado.zen)
  // Ajustes y Source control cuelgan de la barra de actividad
  const flotanteAbierto = useOverlayStore(
    (estado) => estado.open === 'settings' || estado.open === 'sourceControl',
  )
  const hide = useOverlayStore((estado) => estado.hide)
  // El panel de ajustes cuelga de la barra de actividad: si esta se oculta, el panel se cierra
  useEffect(() => {
    if (zen && flotanteAbierto) hide()
  }, [zen, flotanteAbierto, hide])

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg text-fg">
      <header>
        <TitleBar />
        {!zen && <MenuBar />}
      </header>
      <div className="flex min-h-0 flex-1">
        {!zen && <ActivityBar />}
        {!zen && sidebarVisible && <Sidebar />}
        <EditorArea />
      </div>
      <StatusBar />
      <Overlays />
      <Toast />
    </div>
  )
}
