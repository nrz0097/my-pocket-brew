import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import styles from './ui.module.css'

export function PageHeader({ judul, konteks }: { judul: string; konteks: string }) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        <span className={styles.titleStrong}>{judul}</span>
        <span className={styles.titleLight}>{konteks}</span>
      </h1>
    </header>
  )
}

export function EmptyState({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className={styles.empty} aria-labelledby="empty-title">
      <h2 id="empty-title" className={styles.emptyTitle}>
        {judul}
      </h2>
      <div className={styles.emptyBody}>{children}</div>
    </section>
  )
}

export function Memuat({ apa }: { apa: string }) {
  return (
    <p className={styles.loading} role="status">
      Memuat {apa}…
    </p>
  )
}

export function SegeraHadir({ children }: { children: ReactNode }) {
  return (
    <p className={styles.soon}>
      <span className={styles.soonLabel}>Segera hadir</span>
      {children}
    </p>
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: 'primary' | 'secondary' | 'danger' | 'ghost'
  ukuran?: 'normal' | 'small'
  children: ReactNode
}

export function Button({
  varian = 'primary',
  ukuran = 'normal',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const varianClass =
    varian === 'primary'
      ? styles.buttonPrimary
      : varian === 'secondary'
      ? styles.buttonSecondary
      : varian === 'danger'
      ? styles.buttonDanger
      : styles.buttonGhost

  const ukuranClass = ukuran === 'small' ? styles.buttonSmall : ''

  return (
    <button
      className={`${styles.button} ${varianClass} ${ukuranClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}

interface FormGroupProps {
  label: string
  id: string
  helperText?: string
  children: ReactNode
}

export function FormGroup({ label, id, helperText, children }: FormGroupProps) {
  return (
    <div className={styles.formGroup}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children}
      {helperText && <span className={styles.helperText}>{helperText}</span>}
    </div>
  )
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: React.Ref<HTMLInputElement>
}

export function Input({
  className = '',
  autoComplete = 'off',
  autoCorrect = 'off',
  autoCapitalize = 'off',
  spellCheck = false,
  type,
  inputMode,
  pattern,
  onKeyDown,
  onWheel,
  ref,
  ...props
}: InputProps) {
  const isNumber = type === 'number'

  // Pastikan keyboard angka/numpad langsung muncul di HP untuk input angka
  const resolvedInputMode =
    inputMode ??
    (isNumber
      ? props.step === '1'
        ? 'numeric'
        : 'decimal'
      : undefined)

  const resolvedPattern =
    pattern ??
    (isNumber
      ? props.step === '1'
        ? '[0-9]*'
        : '[0-9]*[.,]?[0-9]*'
      : undefined)

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isNumber) {
      // Blok karakter non-angka yang sering diizinkan type=number: 'e', 'E', '+', '-'
      if (['e', 'E', '+', '-'].includes(e.key)) {
        e.preventDefault()
      }
    }
    onKeyDown?.(e)
  }

  const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    if (isNumber) {
      // Mencegah scroll mouse mengubah nilai angka secara tidak sengaja
      e.currentTarget.blur()
    }
    onWheel?.(e)
  }

  return (
    <input
      ref={ref}
      type={type}
      inputMode={resolvedInputMode}
      pattern={resolvedPattern}
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
      data-lpignore="true"
      data-form-type="other"
      className={`${styles.input} ${className}`.trim()}
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      {...props}
    />
  )
}

export function Select({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${styles.select} ${className}`.trim()} {...props}>
      {children}
    </select>
  )
}

export function Textarea({
  className = '',
  autoComplete = 'off',
  autoCorrect = 'off',
  autoCapitalize = 'off',
  spellCheck = false,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
      className={`${styles.textarea} ${className}`.trim()}
      {...props}
    />
  )
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`${styles.card} ${className}`.trim()}>{children}</div>
}

export function Badge({
  sukses = false,
  children,
}: {
  sukses?: boolean
  children: ReactNode
}) {
  return (
    <span className={`${styles.badge} ${sukses ? styles.badgeSuccess : ''}`.trim()}>
      {children}
    </span>
  )
}
