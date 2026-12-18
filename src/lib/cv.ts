import { CV_FILE } from '@/content/files'

// Descarga el CV en PDF creando un enlace temporal (lo usan el comando «Descargar CV» y el de la terminal)
export function downloadCv(): void {
  const enlace = document.createElement('a')
  enlace.href = CV_FILE.url
  enlace.download = CV_FILE.nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
}
