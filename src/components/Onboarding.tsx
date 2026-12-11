import { useState, useRef, type TouchEvent, type ReactNode } from 'react'
import {
  IllustrationDialIn,
  IllustrationPourOver,
  IllustrationRecipeBar,
  IllustrationOfflinePrinter,
} from './OnboardingIllustrations'
import { Button } from './ui'
import styles from './Onboarding.module.css'

export const ONBOARDING_STORAGE_KEY = 'gb_onboarding_completed'

interface OnboardingProps {
  onComplete: () => void
}

interface SlideItem {
  title: string
  desc: string
  illustration: () => ReactNode
}

const SLIDES: SlideItem[] = [
  {
    title: 'Kalibrasi Shot',
    desc: 'Catat rasio dose, yield, durasi ekstraksi, dan tandai resep acuan shot espresso terbaik setiap pagi.',
    illustration: IllustrationDialIn,
  },
  {
    title: 'Seduh Manual',
    desc: 'Panduan seduh pour over dengan interval tuangan air, suhu, rasio seduh, dan catatan tasting notes.',
    illustration: IllustrationPourOver,
  },
  {
    title: 'Resep Bar',
    desc: 'Daftar menu minuman bar lengkap dengan takaran bahan yang kontras dan mudah dilirik oleh barista.',
    illustration: IllustrationRecipeBar,
  },
  {
    title: 'Cetak & Aman',
    desc: 'Cetak catatan kalibrasi ke printer thermal Bluetooth dan simpan seluruh data 100% offline di perangkat.',
    illustration: IllustrationOfflinePrinter,
  },
]

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  const isLast = currentIdx === SLIDES.length - 1

  const finishOnboarding = () => {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
    onComplete()
  }

  const handleNext = () => {
    if (isLast) {
      finishOnboarding()
    } else {
      setCurrentIdx((prev) => Math.min(prev + 1, SLIDES.length - 1))
    }
  }

  const handlePrev = () => {
    setCurrentIdx((prev) => Math.max(prev - 1, 0))
  }

  // Touch Gesture Swiping
  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX
    touchEndX.current = null
  }

  const handleTouchMove = (e: TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX
  }

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return
    const diff = touchStartX.current - touchEndX.current
    const threshold = 45 // minimum swipe distance

    if (diff > threshold) {
      // Swiped Left -> Next
      if (currentIdx < SLIDES.length - 1) {
        setCurrentIdx((prev) => prev + 1)
      } else {
        finishOnboarding()
      }
    } else if (diff < -threshold) {
      // Swiped Right -> Previous
      if (currentIdx > 0) {
        setCurrentIdx((prev) => prev - 1)
      }
    }

    touchStartX.current = null
    touchEndX.current = null
  }

  const activeSlide = SLIDES[currentIdx]
  const IllustrationComp = activeSlide.illustration

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Panduan Aplikasi">
      {/* Top Bar: Brand & Skip Button */}
      <header className={styles.topBar}>
        <span className={styles.brandLabel}>MY POCKET BREW</span>
        <button
          type="button"
          className={styles.skipBtn}
          onClick={finishOnboarding}
          aria-label="Lewati panduan aplikasi"
        >
          Lewati
        </button>
      </header>

      {/* Main Slider Area with Swipe Support */}
      <div
        className={styles.sliderArea}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className={styles.illustrationBox} aria-hidden="true">
          <IllustrationComp />
        </div>

        <div className={styles.contentBox}>
          <h2 className={styles.title}>{activeSlide.title}</h2>
          <p className={styles.desc}>{activeSlide.desc}</p>
        </div>
      </div>

      {/* Bottom Controls */}
      <footer className={styles.bottomControls}>
        {/* Dot Progress Indicators */}
        <div className={styles.dotsWrapper} aria-label="Indikator halaman slide">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`${styles.dot} ${idx === currentIdx ? styles.dotActive : ''}`}
              onClick={() => setCurrentIdx(idx)}
              aria-label={`Buka slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className={styles.actionRow}>
          {currentIdx > 0 && (
            <Button
              type="button"
              varian="secondary"
              onClick={handlePrev}
              style={{ minWidth: 90 }}
            >
              Kembali
            </Button>
          )}
          <Button
            type="button"
            varian="primary"
            className={styles.actionBtn}
            onClick={handleNext}
          >
            {isLast ? 'Mulai' : 'Lanjut'}
          </Button>
        </div>
      </footer>
    </div>
  )
}
