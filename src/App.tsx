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
import { useWorkspaceStore } from '@/store/workspace'

export default function App() {
  const sidebarVisible = useWorkspaceStore((estado) => estado.sidebarVisible)
  useGlobalShortcuts()
  useFullscreenSync()

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg text-fg">
      <header>
        <TitleBar />
        <MenuBar />
      </header>
      <div className="flex min-h-0 flex-1">
        <ActivityBar />
        {sidebarVisible && <Sidebar />}
        <EditorArea />
      </div>
      <StatusBar />
      <Overlays />
      <Toast />
    </div>
  )
}
