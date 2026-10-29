// ¿Es un Apple (macOS, iOS)? Allí el atajo principal usa Cmd en lugar de Ctrl.
export function isMac(): boolean {
  if (typeof navigator === 'undefined') return false
  const datos = (navigator as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData
  const plataforma = datos?.platform ?? navigator.platform ?? ''
  return /mac|iphone|ipad|ipod/i.test(plataforma)
}
