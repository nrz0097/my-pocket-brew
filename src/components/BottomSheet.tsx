import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { XIcon, CheckIcon } from '@phosphor-icons/react'
import styles from './BottomSheet.module.css'

interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  children,
}: BottomSheetProps) {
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
      }, 200)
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
      className={`${styles.overlay} ${isClosing ? styles.overlayClosing : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isClosing) {
          onClose()
        }
      }}
      role="presentation"
    >
      <div
        className={`${styles.sheet} ${isClosing ? styles.sheetClosing : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div
          className={styles.handleContainer}
          onClick={() => {
            if (!isClosing) onClose()
          }}
          role="presentation"
        >
          <div className={styles.handleBar} />
        </div>

        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h3 className={styles.title}>{title}</h3>
            {description && <p className={styles.description}>{description}</p>}
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={() => {
              if (!isClosing) onClose()
            }}
            aria-label="Tutup"
          >
            <XIcon size={18} weight="bold" />
          </button>
        </div>

        <div className={styles.content}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}

interface BottomSheetOptionProps {
  label: string
  sublabel?: string
  badge?: string
  count?: number
  isSelected: boolean
  icon?: ReactNode
  onClick: () => void
}

export function BottomSheetOption({
  label,
  sublabel,
  badge,
  count,
  isSelected,
  icon,
  onClick,
}: BottomSheetOptionProps) {
  return (
    <button
      type="button"
      className={`${styles.optionItem} ${isSelected ? styles.optionItemActive : ''}`}
      onClick={onClick}
    >
      <div className={styles.optionLabelGroup}>
        {icon}
        <div className={styles.optionTextGroup}>
          <span className={styles.optionText}>{label}</span>
          {sublabel && <span className={styles.optionSubtext}>{sublabel}</span>}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {badge && <span className={styles.optionBadge}>{badge}</span>}
        {typeof count === 'number' && (
          <span className={styles.optionCount}>{count}</span>
        )}
        {isSelected && <CheckIcon size={16} weight="bold" />}
      </div>
    </button>
  )
}

