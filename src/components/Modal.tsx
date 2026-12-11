import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { XIcon } from '@phosphor-icons/react'
import styles from './Modal.module.css'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  judul: string
  children: ReactNode
}

export function Modal({ isOpen, onClose, judul, children }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [isRendered, setIsRendered] = useState(isOpen)
  const [isClosing, setIsClosing] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true)
      setIsClosing(false)
    } else if (isRendered) {
      setIsClosing(true)
      const timer = setTimeout(() => {
        setIsRendered(false)
        setIsClosing(false)
      }, 220)
      return () => clearTimeout(timer)
    }
  }, [isOpen, isRendered])

  useEffect(() => {
    if (!isOpen && !isClosing) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isClosing) {
        onClose()
      }
    }

    // Prevent body scrolling when modal is open
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, isClosing, onClose])

  if (!isRendered) return null

  return createPortal(
    <div
      className={`${styles.backdrop} ${isClosing ? styles.backdropClosing : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isClosing) {
          onClose()
        }
      }}
      role="presentation"
    >
      <div
        className={`${styles.modal} ${isClosing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={modalRef}
      >
        <div className={styles.header}>
          <h2 id="modal-title" className={styles.title}>
            {judul}
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={() => {
              if (!isClosing) onClose()
            }}
            aria-label="Tutup jendela dialog"
          >
            <XIcon size={20} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}

