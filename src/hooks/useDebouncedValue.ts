import { useEffect, useState } from 'react'

// Devuelve el valor con retraso: solo cambia cuando deja de cambiar durante `retardoMs`.
// Arranca con el valor actual, así que no hay espera al volver a ver un panel ya rellenado.
export function useDebouncedValue<T>(valor: T, retardoMs: number): T {
  const [retrasado, setRetrasado] = useState(valor)
  useEffect(() => {
    const id = setTimeout(() => setRetrasado(valor), retardoMs)
    return () => clearTimeout(id)
  }, [valor, retardoMs])
  return retrasado
}
