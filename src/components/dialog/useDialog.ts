import { useContext } from 'react'
import { DialogContext } from './DialogContextCore'

export function useDialog() {
  const ctx = useContext(DialogContext)
  if (!ctx) {
    throw new Error('useDialog must be used within a DialogProvider')
  }
  return ctx
}

