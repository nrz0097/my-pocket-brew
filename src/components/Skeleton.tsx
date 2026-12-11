import type { CSSProperties } from 'react'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  radius?: string | number
  className?: string
  style?: CSSProperties
}

export function Skeleton({
  width = '100%',
  height = '1rem',
  radius = 'var(--radius-control)',
  className = '',
  style,
}: SkeletonProps) {
  return (
    <div
      className={`${styles.skeleton} ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
      aria-hidden="true"
    />
  )
}

export function SkeletonRow() {
  return (
    <div className={styles.rowSkeleton} aria-hidden="true">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flex: 1 }}>
        <Skeleton width={38} height={38} radius="var(--radius-full)" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
          <Skeleton width="60%" height="14px" />
          <Skeleton width="40%" height="10px" />
        </div>
      </div>
      <Skeleton width="48px" height="24px" radius="var(--radius-full)" />
    </div>
  )
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className={styles.listStack} aria-label="Memuat data…" role="status">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  )
}

export function SkeletonCardGrid({ count = 4 }: { count?: number }) {
  return (
    <div className={styles.cardGrid} aria-label="Memuat data…" role="status">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.cardSkeleton}>
          <div className={styles.cardHeaderRow}>
            <Skeleton width="45%" height="16px" radius="var(--radius-full)" />
            <Skeleton width="30%" height="14px" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
            <Skeleton width="85%" height="16px" />
            <Skeleton width="60%" height="12px" />
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 'var(--space-2)' }}>
            <Skeleton width="40%" height="12px" />
          </div>
        </div>
      ))}
    </div>
  )
}

