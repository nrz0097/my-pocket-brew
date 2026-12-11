import { useState, useRef, useEffect } from 'react'
import { PlayIcon, StopIcon, ArrowCounterClockwiseIcon } from '@phosphor-icons/react'
import { useWakeLock } from '../../lib/useWakeLock'
import { triggerHaptic } from '../../lib/haptic'
import styles from './Timer.module.css'

interface TimerProps {
  durasiSaatIni: number
  onDurasiSelesai: (detik: number) => void
}

export function Timer({ durasiSaatIni, onDurasiSelesai }: TimerProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [runningElapsedMs, setRunningElapsedMs] = useState(0)

  const startTimeRef = useRef<number | null>(null)
  const baseMsRef = useRef(0)
  const animFrameRef = useRef<number | null>(null)

  useWakeLock(isRunning)

  const startTimer = () => {
    triggerHaptic('light')
    baseMsRef.current = durasiSaatIni * 1000
    startTimeRef.current = performance.now()
    setRunningElapsedMs(baseMsRef.current)
    setIsRunning(true)

    const tick = () => {
      if (startTimeRef.current !== null) {
        const now = performance.now()
        const diff = now - startTimeRef.current
        setRunningElapsedMs(baseMsRef.current + diff)
        animFrameRef.current = requestAnimationFrame(tick)
      }
    }

    animFrameRef.current = requestAnimationFrame(tick)
  }

  const stopTimer = () => {
    triggerHaptic('medium')
    if (startTimeRef.current !== null) {
      const finalDiff = performance.now() - startTimeRef.current
      const total = baseMsRef.current + finalDiff
      const detik = Math.round((total / 1000) * 10) / 10
      onDurasiSelesai(detik)
    }
    startTimeRef.current = null
    setIsRunning(false)
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }
  }

  const resetTimer = () => {
    triggerHaptic('light')
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }
    startTimeRef.current = null
    setIsRunning(false)
    setRunningElapsedMs(0)
    onDurasiSelesai(0)
  }

  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0
    onDurasiSelesai(val)
  }

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [])

  const totalDetik = isRunning
    ? (runningElapsedMs / 1000).toFixed(1)
    : durasiSaatIni.toFixed(1)

  return (
    <div className={styles.container}>
      <div className={styles.display} role="timer" aria-live="off" aria-label={`Waktu ekstraksi ${totalDetik} detik`}>
        <span className={`${styles.digits} ${isRunning ? styles.running : ''}`}>
          {totalDetik}
        </span>
        <span className={styles.unit}>detik</span>
      </div>

      <div className={styles.controls}>
        {isRunning ? (
          <button
            type="button"
            className={`${styles.btnMain} ${styles.btnStop}`}
            onClick={stopTimer}
            aria-label="Hentikan timer ekstraksi"
          >
            <StopIcon size={20} weight="fill" aria-hidden="true" />
            <span>Stop Ekstraksi</span>
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.btnMain} ${styles.btnStart}`}
            onClick={startTimer}
            aria-label="Mulai timer ekstraksi"
          >
            <PlayIcon size={20} weight="fill" aria-hidden="true" />
            <span>Mulai Stopwatch</span>
          </button>
        )}

        <button
          type="button"
          className={styles.btnReset}
          onClick={resetTimer}
          disabled={isRunning || durasiSaatIni === 0}
          aria-label="Reset timer ke nol"
        >
          <ArrowCounterClockwiseIcon size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Direct manual input row */}
      <div className={styles.manualRow}>
        <label htmlFor="timer-manual-input">Atau ketik waktu manual:</label>
        <input
          id="timer-manual-input"
          type="number"
          inputMode="decimal"
          pattern="[0-9]*[.,]?[0-9]*"
          step="0.1"
          min="0"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className={styles.manualInput}
          value={durasiSaatIni || ''}
          onChange={handleManualInputChange}
          onKeyDown={(e) => {
            if (['e', 'E', '+', '-'].includes(e.key)) {
              e.preventDefault()
            }
          }}
          placeholder="0.0"
          disabled={isRunning}
        />
        <span>detik</span>
      </div>
    </div>
  )
}
