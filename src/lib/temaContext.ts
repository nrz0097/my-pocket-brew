import { createContext, useContext } from 'react'

export type PilihanTema = 'terang' | 'gelap' | 'sistem'

export interface TemaContextType {
  tema: PilihanTema
  setTema: (t: PilihanTema) => void
}

export const TemaContext = createContext<TemaContextType | null>(null)

export function useTema() {
  const ctx = useContext(TemaContext)
  if (!ctx) throw new Error('useTema dipakai di luar TemaProvider')
  return ctx
}

