import { useState, useRef, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  PlayIcon,
  PauseIcon,
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  CheckIcon,
} from '@phosphor-icons/react'
import type { TeknikBrew } from '../../db/types'
import { useWakeLock } from '../../lib/useWakeLock'
import { useDialog } from '../../components/dialog'
import { triggerHaptic } from '../../lib/haptic'
import { formatWaktu, formatInterval, formatDetikRingkas } from '../../lib/waktuBrew'
import styles from './ModeSeduh.module.css'

interface ModeSeduhProps {
  resep: TeknikBrew
  onClose: () => void
}

export function ModeSeduh({ resep, onClose }: ModeSeduhProps) {
  const dialog = useDialog()
  const [isRunning, setIsRunning] = useState(true)
  const [elapsedSec, setElapsedSec] = useState(0)

  const startTimeRef = useRef<number | null>(null)
  const previousElapsedRef = useRef(0)
  const lastStepIndexRef = useRef<number>(-1)

  useWakeLock(isRunning)

  // Normalize steps with valid selesaiDetik & durasiDetik
  const steps = useMemo(() => {
    return resep.langkah
      .map((l, idx, arr) => {
        const mulai = l.mulaiDetik
        const next = arr[idx + 1]
        const selesai =
          l.selesaiDetik !== undefined
            ? l.selesaiDetik
            : next
              ? next.mulaiDetik
              : mulai + (l.durasiDetik || 45)
        const durasi =
          l.durasiDetik !== undefined ? l.durasiDetik : Math.max(1, selesai - mulai)
        return {
          ...l,
          mulaiDetik: mulai,
          selesaiDetik: selesai,
          durasiDetik: durasi,
        }
      })
      .sort((a, b) => a.mulaiDetik - b.mulaiDetik)
  }, [resep.langkah])

  const maxAir = useMemo(() => {
    return steps.reduce((max, l) => Math.max(max, l.targetAirGram || 0), 0)
  }, [steps])

  // Determine current active step based on elapsed seconds
  let currentStepIdx = 0
  for (let i = 0; i < steps.length; i++) {
    if (elapsedSec >= steps[i].mulaiDetik) {
      currentStepIdx = i
    }
  }

  // Trigger haptic feedback when entering a new step
  useEffect(() => {
    if (lastStepIndexRef.current !== -1 && lastStepIndexRef.current !== currentStepIdx) {
      triggerHaptic('timer')
    }
    lastStepIndexRef.current = currentStepIdx
  }, [currentStepIdx])

  // Animation frame timer loop
  useEffect(() => {
    if (!isRunning) {
      startTimeRef.current = null
      return
    }

    startTimeRef.current = performance.now()
    let frameId: number

    function loop() {
      if (startTimeRef.current !== null) {
        const diffSec = (performance.now() - startTimeRef.current) / 1000
        setElapsedSec(previousElapsedRef.current + diffSec)
        frameId = requestAnimationFrame(loop)
      }
    }

    frameId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [isRunning])

  const togglePlayPause = () => {
    if (isRunning) {
      if (startTimeRef.current !== null) {
        const diffSec = (performance.now() - startTimeRef.current) / 1000
        previousElapsedRef.current += diffSec
      }
      startTimeRef.current = null
      setIsRunning(false)
      triggerHaptic('light')
    } else {
      setIsRunning(true)
      triggerHaptic('medium')
    }
  }

  const handleReset = async () => {
    const yakin = await dialog.confirm({
      title: 'Ulangi Seduh',
      pesan: 'Kembalikan stopwatch ke 00:00?',
      confirmText: 'Ulangi',
      cancelText: 'Batal',
    })
    if (yakin) {
      startTimeRef.current = isRunning ? performance.now() : null
      previousElapsedRef.current = 0
      setElapsedSec(0)
      triggerHaptic('medium')
    }
  }

  const handleJumpToStep = (targetIdx: number) => {
    const target = steps[targetIdx]
    if (!target) return
    previousElapsedRef.current = target.mulaiDetik
    if (isRunning) {
      startTimeRef.current = performance.now()
    }
    setElapsedSec(target.mulaiDetik)
    triggerHaptic('light')
  }

  const handleKeluar = async () => {
    const confirmed = await dialog.confirm({
      title: 'Keluar Mode Seduh',
      pesan: 'Selesaikan sesi panduan seduh ini dan kembali ke menu?',
      confirmText: 'Keluar',
      cancelText: 'Lanjut',
    })
    if (confirmed) {
      onClose()
    }
  }

  const activeStep = steps[currentStepIdx] || steps[0]
  const prevStep = currentStepIdx > 0 ? steps[currentStepIdx - 1] : null
  const deltaGram =
    activeStep.targetAirGram !== undefined
      ? activeStep.targetAirGram - (prevStep?.targetAirGram || 0)
      : 0

  // Interval countdown & progress for active step
  const stepElapsed = Math.max(0, elapsedSec - activeStep.mulaiDetik)
  const stepTotal = activeStep.durasiDetik || Math.max(1, activeStep.selesaiDetik - activeStep.mulaiDetik)
  const stepRemaining = Math.max(0, activeStep.selesaiDetik - elapsedSec)
  const stepPercent = Math.min(100, Math.max(0, (stepElapsed / stepTotal) * 100))

  const aksiLabels: Record<string, { label: string; desc: string }> = {
    bloom: { label: 'Blooming', desc: 'Basahi seluruh kopi secara merata & biarkan gas CO2 keluar' },
    tunggu: { label: 'Tunggu', desc: 'Jeda perkolasi, biarkan air meresap & menetes teratur' },
    pour: { label: 'Pouring', desc: 'Tuang air seduh secara stabil melingkar ke server' },
    swirl: { label: 'Swirl', desc: 'Pusingkan dripper perlahan untuk meratakan dasar kopi' },
    stir: { label: 'Stir', desc: 'Aduk lembut menggunakan sendok seduh' },
    drawdown: { label: 'Drawdown', desc: 'Biarkan air turun tuntas hingga tetes terakhir' },
  }

  const infoAksi = aksiLabels[activeStep.aksi] || { label: activeStep.aksi, desc: 'Instruksi seduh' }

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={`Mode seduh ${resep.nama}`}>
      {/* 1. Top Header */}
      <header className={styles.header}>
        <div className={styles.headerInfo}>
          <h2 className={styles.resepTitle}>{resep.nama}</h2>
          <p className={styles.resepMeta}>
            Dose: {resep.doseGram}g • Suhu: {resep.suhu}°C {resep.grindSetting ? `• Dial: ${resep.grindSetting}` : ''} • Target: {maxAir}g
          </p>
        </div>
        <button type="button" className={styles.btnClose} onClick={handleKeluar}>
          Keluar
        </button>
      </header>

      {/* 2. Top Segmented Progress Bar */}
      <div className={styles.progressBar} aria-label={`Tahap ${currentStepIdx + 1} dari ${steps.length}`}>
        {steps.map((_, i) => (
          <div
            key={i}
            className={`${styles.progressSegment} ${
              i < currentStepIdx
                ? styles.progressCompleted
                : i === currentStepIdx
                  ? styles.progressActive
                  : ''
            }`}
          />
        ))}
      </div>

      {/* 3. Main Digital Timer Hero */}
      <div className={styles.timerHero}>
        <div className={`${styles.timerDigits} ${isRunning ? styles.timerDigitsActive : ''}`}>
          {formatWaktu(elapsedSec)}
        </div>
        <div className={styles.timerStatus}>
          <span className={`${styles.statusDot} ${isRunning ? styles.statusDotActive : ''}`} />
          <span>{isRunning ? 'Sedang berjalan • Layar aktif' : 'Dijeda'}</span>
        </div>
      </div>

      {/* 4. Active Step Live Hero Card */}
      {activeStep && (
        <section className={styles.stepCard} aria-label="Tahapan aktif saat ini">
          <div className={styles.stepHeaderRow}>
            <div className={styles.stepBadges}>
              <span className={styles.stepBadge}>
                Tahap {currentStepIdx + 1}/{steps.length}
              </span>
              <span className={styles.stepIntervalTag}>
                {formatInterval(activeStep.mulaiDetik, activeStep.selesaiDetik)}
              </span>
            </div>
            <span className={styles.stepCountdown}>
              {stepRemaining > 0 ? `${Math.ceil(stepRemaining)}s tersisa` : 'Waktu habis'}
            </span>
          </div>

          <div className={styles.stepMainGrid}>
            <div>
              <div className={styles.stepActionName}>{infoAksi.label}</div>
              <div className={styles.stepActionDesc}>{infoAksi.desc}</div>
            </div>

            {activeStep.targetAirGram !== undefined && (
              <div className={styles.targetAirBox}>
                <div className={styles.targetAirNumber}>{activeStep.targetAirGram}g</div>
                <div className={styles.targetAirLabel}>
                  <span>Target Timbangan</span>
                  {deltaGram > 0 && <span className={styles.targetAirDelta}>(+{deltaGram}g)</span>}
                </div>
              </div>
            )}
          </div>

          {/* Live Step Interval Fill Bar */}
          <div className={styles.stepProgressBarTrack}>
            <div
              className={styles.stepProgressBarFill}
              style={{ width: `${stepPercent}%` }}
            />
          </div>

          {activeStep.catatan && (
            <div className={styles.stepNotes}>
              <strong>Instruksi:</strong> {activeStep.catatan}
            </div>
          )}
        </section>
      )}

      {/* 5. Roadmap Stages List (Barista Timeline) */}
      <section className={styles.timelineSection} aria-label="Daftar seluruh tahapan seduh">
        <h3 className={styles.timelineTitle}>Rangkaian Interval Seduh</h3>
        <div className={styles.timelineList}>
          {steps.map((st, i) => {
            const isCurrent = i === currentStepIdx
            const isCompleted = i < currentStepIdx
            return (
              <div
                key={i}
                className={`${styles.timelineItem} ${
                  isCurrent ? styles.timelineItemActive : isCompleted ? styles.timelineItemCompleted : ''
                }`}
                onClick={() => handleJumpToStep(i)}
                title="Ketuk untuk lompat ke tahap ini"
              >
                <div className={styles.timelineLeft}>
                  {isCompleted ? (
                    <CheckIcon size={14} weight="bold" style={{ color: 'var(--success)' }} />
                  ) : (
                    <span style={{ fontSize: '11px', color: isCurrent ? 'var(--accent)' : 'var(--text-muted)' }}>
                      #{i + 1}
                    </span>
                  )}
                  <span className={styles.timelineInterval}>
                    {formatInterval(st.mulaiDetik, st.selesaiDetik)}
                  </span>
                  <span className={styles.timelineAction}>{st.aksi}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    ({formatDetikRingkas(st.durasiDetik)})
                  </span>
                </div>
                {st.targetAirGram !== undefined && (
                  <div className={styles.timelineRight}>{st.targetAirGram}g</div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* 6. Action Controls: Strictly 1-word buttons */}
      <footer className={styles.controlsRow}>
        <button
          type="button"
          className={`${styles.btnControl} ${styles.btnResetAction}`}
          onClick={handleReset}
          title="Reset timer ke nol"
        >
          <ArrowCounterClockwiseIcon size={16} weight="bold" />
          <span>Ulangi</span>
        </button>

        <button
          type="button"
          className={`${styles.btnControl} ${styles.btnPrimaryAction}`}
          onClick={togglePlayPause}
        >
          {isRunning ? (
            <>
              <PauseIcon size={18} weight="fill" />
              <span>Jeda</span>
            </>
          ) : (
            <>
              <PlayIcon size={18} weight="fill" />
              <span>Lanjut</span>
            </>
          )}
        </button>

        <button
          type="button"
          className={`${styles.btnControl} ${styles.btnSuccessAction}`}
          onClick={onClose}
          title="Selesaikan sesi seduh"
        >
          <CheckCircleIcon size={18} weight="bold" />
          <span>Selesai</span>
        </button>
      </footer>
    </div>,
    document.body,
  )
}
