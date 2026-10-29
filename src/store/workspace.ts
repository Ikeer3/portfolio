import { create } from 'zustand'
import { certificateTabId, previewTabId, type FileId, type TabId } from '@/content/files'

export type SidebarView = 'explorer' | 'search'

export const MAX_RECIENTES = 5

// Las vistas previas y los certificados no cuentan como «archivos abiertos recientemente»
const esArchivo = (id: TabId): id is FileId => !id.includes(':')

// Pestaña que queda activa al cerrar `cerrada`: la vecina de la derecha o, si no hay, la de la izquierda
export function activeAfterClosing(
  pestanas: readonly TabId[],
  cerrada: TabId,
  activa: TabId | null,
): TabId | null {
  if (activa !== cerrada) return activa
  const indice = pestanas.indexOf(cerrada)
  const restantes = pestanas.filter((id) => id !== cerrada)
  return restantes[indice] ?? restantes[indice - 1] ?? null
}

interface WorkspaceState {
  tabs: TabId[]
  activeId: TabId | null
  // Archivos abiertos en esta sesión, del más reciente al más antiguo (menú Archivo)
  recent: FileId[]
  sidebarVisible: boolean
  sidebarView: SidebarView
  openFile: (id: TabId) => void
  // Abre (o activa, si ya estaba abierta) la vista previa de un proyecto en una pestaña
  openPreview: (idProyecto: string) => void
  // Abre (o activa) el visor de un certificado en una pestaña
  openCertificate: (idCertificado: string) => void
  closeTab: (id: TabId) => void
  closeAllTabs: () => void
  nextTab: () => void
  prevTab: () => void
  toggleSidebar: () => void
  // Muestra una vista en la barra lateral; si ya era la visible, oculta la barra
  showSidebarView: (vista: SidebarView) => void
  // Muestra una vista de la barra lateral sin ocultarla si ya estaba visible
  revealSidebarView: (vista: SidebarView) => void
}

// Las pestañas NO se recuerdan al recargar: siempre arranca solo con home.tsx
export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  tabs: ['home'],
  activeId: 'home',
  recent: ['home'],
  sidebarVisible: true,
  sidebarView: 'explorer',

  openFile: (id) =>
    set((estado) => ({
      tabs: estado.tabs.includes(id) ? estado.tabs : [...estado.tabs, id],
      activeId: id,
      recent: esArchivo(id)
        ? [id, ...estado.recent.filter((previo) => previo !== id)].slice(0, MAX_RECIENTES)
        : estado.recent,
    })),

  openPreview: (idProyecto) => get().openFile(previewTabId(idProyecto)),

  openCertificate: (idCertificado) => get().openFile(certificateTabId(idCertificado)),

  closeTab: (id) =>
    set((estado) => ({
      tabs: estado.tabs.filter((pestana) => pestana !== id),
      activeId: activeAfterClosing(estado.tabs, id, estado.activeId),
    })),

  closeAllTabs: () => set({ tabs: [], activeId: null }),

  nextTab: () => moverPestana(get, set, 1),
  prevTab: () => moverPestana(get, set, -1),

  toggleSidebar: () => set((estado) => ({ sidebarVisible: !estado.sidebarVisible })),

  revealSidebarView: (vista) => set({ sidebarVisible: true, sidebarView: vista }),

  showSidebarView: (vista) =>
    set((estado) =>
      estado.sidebarVisible && estado.sidebarView === vista
        ? { sidebarVisible: false }
        : { sidebarVisible: true, sidebarView: vista },
    ),
}))

// Activa la pestaña anterior o siguiente, dando la vuelta en los extremos
function moverPestana(
  get: () => WorkspaceState,
  set: (parcial: Partial<WorkspaceState>) => void,
  paso: 1 | -1,
): void {
  const { tabs, activeId } = get()
  if (tabs.length === 0) return
  const actual = activeId ? tabs.indexOf(activeId) : -1
  const destino = tabs[(actual + paso + tabs.length) % tabs.length]
  if (destino) set({ activeId: destino })
}
