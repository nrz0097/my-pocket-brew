import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import {
  CheckCircleIcon,
  WarningCircleIcon,
  WarningIcon,
  InfoIcon,
} from '@phosphor-icons/react'
import { Button } from '../ui'
import { triggerHaptic } from '../../lib/haptic'
import { DialogContext } from './DialogContextCore'
import type { AlertOptions, ConfirmOptions, DialogVarian, ToastItem } from './types'
import styles from './Dialog.module.css'

interface ActiveDialogState {
  type: 'confirm' | 'alert'
  title: string
  pesan: string
  confirmText?: string
  cancelText?: string
  buttonText?: string
  varian: DialogVarian
  resolve: (val: boolean) => void
}

export function DialogProvider({ children }: { children: ReactNode }) {
  const [activeDialog, setActiveDialog] = useState<ActiveDialogState | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    triggerHaptic('medium')
    return new Promise((resolve) => {
      setActiveDialog({
        type: 'confirm',
        title: opts.title,
        pesan: opts.pesan,
        confirmText: opts.confirmText || 'Konfirmasi',
        cancelText: opts.cancelText || 'Batal',
        varian: opts.varian || 'primary',
        resolve,
      })
    })
  }, [])

  const alert = useCallback((opts: AlertOptions): Promise<void> => {
    triggerHaptic('warning')
    return new Promise((resolve) => {
      setActiveDialog({
        type: 'alert',
        title: opts.title || 'Perhatian',
        pesan: opts.pesan,
        buttonText: opts.buttonText || 'Mengerti',
        varian: opts.varian || 'info',
        resolve: () => resolve(),
      })
    })
  }, [])

  const addToast = useCallback(
    (pesan: string, varian: 'success' | 'error' | 'warning' | 'info') => {
      if (varian === 'success') {
        triggerHaptic('success')
      } else if (varian === 'error' || varian === 'warning') {
        triggerHaptic('warning')
      } else {
        triggerHaptic('light')
      }
      const id = crypto.randomUUID()
      setToasts((prev) => [...prev.slice(-2), { id, pesan, varian }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3500)
    },
    [],
  )

  const toast = {
    success: useCallback((pesan: string) => addToast(pesan, 'success'), [addToast]),
    error: useCallback((pesan: string) => addToast(pesan, 'error'), [addToast]),
    warning: useCallback((pesan: string) => addToast(pesan, 'warning'), [addToast]),
    info: useCallback((pesan: string) => addToast(pesan, 'info'), [addToast]),
  }

  const handleClose = useCallback(
    (result: boolean) => {
      if (activeDialog) {
        activeDialog.resolve(result)
        setActiveDialog(null)
      }
    },
    [activeDialog],
  )

  // Handle ESC key and scroll locking
  useEffect(() => {
    if (!activeDialog) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose(false)
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeDialog, handleClose])

  const renderIcon = (varian: DialogVarian) => {
    switch (varian) {
      case 'danger':
        return <WarningCircleIcon size={22} weight="fill" />
      case 'warning':
        return <WarningIcon size={22} weight="fill" />
      case 'info':
        return <InfoIcon size={22} weight="fill" />
      default:
        return <CheckCircleIcon size={22} weight="fill" />
    }
  }

  const getIconClass = (varian: DialogVarian) => {
    switch (varian) {
      case 'danger':
        return styles.iconDanger
      case 'warning':
        return styles.iconWarning
      case 'info':
        return styles.iconInfo
      default:
        return styles.iconPrimary
    }
  }

  return (
    <DialogContext.Provider value={{ confirm, alert, toast }}>
      {children}

      {/* Compact Dialog Modal (Portal to body) */}
      {activeDialog &&
        createPortal(
          <div
            className={`${styles.backdrop} ${styles.backdropCenter}`}
            onClick={() => handleClose(false)}
            role="presentation"
          >
            <div
              className={`${styles.dialogCard} ${styles.dialogCardCenter}`}
              onClick={(e) => e.stopPropagation()}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="compact-dialog-title"
              aria-describedby="compact-dialog-desc"
            >
              <div className={styles.dialogHeader}>
                <div className={`${styles.iconWrapper} ${getIconClass(activeDialog.varian)}`}>
                  {renderIcon(activeDialog.varian)}
                </div>
                <div className={styles.headerText}>
                  <h3 id="compact-dialog-title" className={styles.dialogTitle}>
                    {activeDialog.title}
                  </h3>
                  <p id="compact-dialog-desc" className={styles.dialogMessage}>
                    {activeDialog.pesan}
                  </p>
                </div>
              </div>

              <div className={styles.dialogActions}>
                {activeDialog.type === 'confirm' ? (
                  <>
                    <Button
                      type="button"
                      varian="secondary"
                      ukuran="small"
                      onClick={() => handleClose(false)}
                    >
                      {activeDialog.cancelText}
                    </Button>
                    <Button
                      type="button"
                      autoFocus
                      varian={activeDialog.varian === 'danger' ? 'danger' : 'primary'}
                      ukuran="small"
                      onClick={() => handleClose(true)}
                    >
                      {activeDialog.confirmText}
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    autoFocus
                    varian={activeDialog.varian === 'danger' ? 'danger' : 'primary'}
                    ukuran="small"
                    onClick={() => handleClose(true)}
                  >
                    {activeDialog.buttonText}
                  </Button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Floating Compact Toasts (Portal to body) */}
      {toasts.length > 0 &&
        createPortal(
          <div className={styles.toastContainer} role="status" aria-live="polite">
            {toasts.map((t) => {
              const toastClass =
                t.varian === 'success'
                  ? styles.toastSuccess
                  : t.varian === 'error'
                  ? styles.toastError
                  : t.varian === 'warning'
                  ? styles.toastWarning
                  : styles.toastInfo

              return (
                <div
                  key={t.id}
                  className={`${styles.toastPill} ${toastClass}`}
                  onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                  title="Klik untuk menutup"
                >
                  <span className={styles.toastIcon}>
                    {t.varian === 'success' && <CheckCircleIcon size={16} weight="fill" />}
                    {t.varian === 'error' && <WarningCircleIcon size={16} weight="fill" />}
                    {t.varian === 'warning' && <WarningIcon size={16} weight="fill" />}
                    {t.varian === 'info' && <InfoIcon size={16} weight="fill" />}
                  </span>
                  <span>{t.pesan}</span>
                </div>
              )
            })}
          </div>,
          document.body,
        )}
    </DialogContext.Provider>
  )
}
