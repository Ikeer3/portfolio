import type { Theme } from '@/themes'

// Muestra del tema: mitad color de fondo, mitad color de acento
export function ThemeSwatch({ tema }: { tema: Theme }) {
  return (
    <span
      aria-hidden="true"
      style={{
        background: `linear-gradient(135deg, ${tema.tokens.bg} 50%, ${tema.tokens.accent} 50%)`,
      }}
      className="size-5 shrink-0 rounded-full border border-line"
    />
  )
}
