import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Icon } from '@phosphor-icons/react'
import { Button } from './ui'
import styles from './EmptyState.module.css'

export interface EmptyStateProps {
  icon: Icon
  title: string
  description?: string
  actionLabel?: string
  actionIcon?: Icon
  onAction?: () => void
  actionTo?: string
  secondaryLabel?: string
  onSecondaryAction?: () => void
  children?: ReactNode
}

export function EmptyState({
  icon: IconComponent,
  title,
  description,
  actionLabel,
  actionIcon: ActionIcon,
  onAction,
  actionTo,
  secondaryLabel,
  onSecondaryAction,
  children,
}: EmptyStateProps) {
  return (
    <div className={styles.emptyContainer}>
      <div className={styles.emptyIconCircle}>
        <IconComponent size={28} weight="fill" />
      </div>
      <h2 className={styles.emptyTitle}>{title}</h2>
      {description && <p className={styles.emptyDesc}>{description}</p>}

      {children}

      <div className={styles.actionGroup}>
        {actionLabel && (
          actionTo ? (
            <Link to={actionTo} className={styles.actionLink}>
              <Button varian="primary" style={{ minHeight: 44, padding: '0 24px' }}>
                {ActionIcon && <ActionIcon size={18} weight="bold" />}
                <span>{actionLabel}</span>
              </Button>
            </Link>
          ) : (
            <Button
              varian="primary"
              onClick={onAction}
              style={{ minHeight: 44, padding: '0 24px' }}
            >
              {ActionIcon && <ActionIcon size={18} weight="bold" />}
              <span>{actionLabel}</span>
            </Button>
          )
        )}

        {secondaryLabel && onSecondaryAction && (
          <Button
            varian="secondary"
            ukuran="small"
            onClick={onSecondaryAction}
            style={{ minHeight: 40 }}
          >
            <span>{secondaryLabel}</span>
          </Button>
        )}
      </div>
    </div>
  )
}

