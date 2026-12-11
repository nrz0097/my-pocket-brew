import { useState } from 'react'
import { CaretDownIcon } from '@phosphor-icons/react'
import { BottomSheet, BottomSheetOption } from './BottomSheet'
import styles from './BottomSheetSelect.module.css'

export interface SelectOption {
  value: string
  label: string
  sublabel?: string
  count?: number
  badge?: string
}

export interface BottomSheetSelectProps {
  id?: string
  label: string
  placeholder?: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  helperText?: string
  disabled?: boolean
  className?: string
}

export function BottomSheetSelect({
  id,
  label,
  placeholder = 'Pilih opsi…',
  value,
  options,
  onChange,
  disabled = false,
  className = '',
}: BottomSheetSelectProps) {
  const [isOpen, setIsOpen] = useState(false)

  const selectedOption = options.find((opt) => opt.value === value)
  const displayLabel = selectedOption ? selectedOption.label : placeholder

  return (
    <>
      <button
        type="button"
        id={id}
        className={`${styles.trigger} ${className}`.trim()}
        onClick={() => setIsOpen(true)}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span
          className={`${styles.triggerValue} ${!selectedOption ? styles.placeholder : ''}`}
        >
          {displayLabel}
        </span>
        <CaretDownIcon size={14} weight="bold" className={styles.caretIcon} />
      </button>

      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        description={`Pilih salah satu ${label.toLowerCase()}`}
      >
        {options.map((opt) => (
          <BottomSheetOption
            key={opt.value}
            label={opt.label}
            sublabel={opt.sublabel}
            badge={opt.badge}
            count={opt.count}
            isSelected={opt.value === value}
            onClick={() => {
              onChange(opt.value)
              setIsOpen(false)
            }}
          />
        ))}
      </BottomSheet>
    </>
  )
}

