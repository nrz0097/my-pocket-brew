export type DialogVarian = 'primary' | 'danger' | 'warning' | 'info'

export interface ConfirmOptions {
  title: string
  pesan: string
  confirmText?: string
  cancelText?: string
  varian?: 'primary' | 'danger' | 'warning'
}

export interface AlertOptions {
  title?: string
  pesan: string
  buttonText?: string
  varian?: DialogVarian
}

export interface ToastItem {
  id: string
  pesan: string
  varian: 'success' | 'error' | 'warning' | 'info'
}

export interface DialogContextValue {
  confirm: (opts: ConfirmOptions) => Promise<boolean>
  alert: (opts: AlertOptions) => Promise<void>
  toast: {
    success: (pesan: string) => void
    error: (pesan: string) => void
    warning: (pesan: string) => void
    info: (pesan: string) => void
  }
}

