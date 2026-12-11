import { useState, useRef, useMemo, type PointerEvent as ReactPointerEvent } from 'react'
import {
  ArrowLeftIcon,
  CompassIcon,
  DropIcon,
  CoffeeIcon,
  CheckCircleIcon,
  LightbulbIcon,
  ArrowCounterClockwiseIcon,
} from '@phosphor-icons/react'
import { triggerHaptic } from '../../lib/haptic'
import {
  FLAVOR_PRESETS_BREW,
  FLAVOR_PRESETS_ESPRESSO,
  COMPASS_LEGEND,
  getCompassRecommendation,
  type CompassMode,
  type FlavorPreset,
} from './brewCompassData'
import otherStyles from './OtherPage.module.css'
import styles from './BrewCompassSubview.module.css'

interface BrewCompassSubviewProps {
  onBack: () => void
  initialMode?: CompassMode
}

const SVG_SIZE = 300
const CENTER = SVG_SIZE / 2
const OUTER_RADIUS = 112
const GREEN_RADIUS = OUTER_RADIUS * 0.34

export function BrewCompassSubview({
  onBack,
  initialMode = 'brew',
}: BrewCompassSubviewProps) {
  const [mode, setMode] = useState<CompassMode>(initialMode)
  const [point, setPoint] = useState<{ x: number; y: number }>({ x: -0.78, y: 0.12 })
  const [activePresetId, setActivePresetId] = useState<string | null>('sour')
  const [isDragging, setIsDragging] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  const presets = mode === 'brew' ? FLAVOR_PRESETS_BREW : FLAVOR_PRESETS_ESPRESSO
  const legendItems = COMPASS_LEGEND[mode]

  const recommendation = useMemo(
    () => getCompassRecommendation(mode, point.x, point.y),
    [mode, point.x, point.y],
  )

  const handleModeChange = (nextMode: CompassMode) => {
    if (nextMode === mode) return
    triggerHaptic('light')
    setMode(nextMode)
    // Pertahankan posisi titik saat ganti mode agar perbandingan langsung terlihat
    setActivePresetId(null)
  }

  const updatePointFromClient = (clientX: number, clientY: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const scaleX = SVG_SIZE / rect.width
    const scaleY = SVG_SIZE / rect.height
    const svgX = (clientX - rect.left) * scaleX
    const svgY = (clientY - rect.top) * scaleY

    let nx = (svgX - CENTER) / OUTER_RADIUS
    let ny = (svgY - CENTER) / OUTER_RADIUS

    const dist = Math.hypot(nx, ny)
    if (dist > 0.92) {
      nx = (nx / dist) * 0.92
      ny = (ny / dist) * 0.92
    }

    setPoint({ x: nx, y: ny })
    setActivePresetId(null)
  }

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    triggerHaptic('light')
    updatePointFromClient(e.clientX, e.clientY)
  }

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!isDragging) return
    updatePointFromClient(e.clientX, e.clientY)
  }

  const handlePointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!isDragging) return
    setIsDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleSelectPreset = (preset: FlavorPreset) => {
    triggerHaptic('light')
    setPoint({ x: preset.x, y: preset.y })
    setActivePresetId(preset.id)
  }

  const handleResetCenter = () => {
    triggerHaptic('light')
    setPoint({ x: 0, y: 0 })
    setActivePresetId('balanced')
  }

  const pinX = CENTER + point.x * OUTER_RADIUS
  const pinY = CENTER + point.y * OUTER_RADIUS

  // Hitung ujung panah arah perbaikan (dari pin menuju tepi zona hijau)
  const distFromCenter = Math.hypot(point.x, point.y)
  const showGuideArrow = !recommendation.isBalanced && distFromCenter > 0.36
  const arrowEndX = showGuideArrow
    ? CENTER + (point.x / distFromCenter) * (GREEN_RADIUS * 0.65)
    : CENTER
  const arrowEndY = showGuideArrow
    ? CENTER + (point.y / distFromCenter) * (GREEN_RADIUS * 0.65)
    : CENTER

  return (
    <div className={otherStyles.container}>
      {/* Subview Header */}
      <header className={otherStyles.subviewHeader}>
        <div className={otherStyles.subviewLeft}>
          <button
            type="button"
            className={otherStyles.backBtn}
            onClick={onBack}
            aria-label="Kembali"
          >
            <ArrowLeftIcon size={20} weight="bold" />
          </button>
          <div className={otherStyles.headerText}>
            <h1 className={otherStyles.title}>Brew Compass</h1>
            <p className={otherStyles.subtitle}>Panduan kalibrasi rasa seduhan</p>
          </div>
        </div>
        <button
          type="button"
          className={styles.resetIconBtn}
          onClick={handleResetCenter}
          aria-label="Pusatkan ke zona seimbang"
          title="Reset ke titik seimbang"
        >
          <ArrowCounterClockwiseIcon size={18} weight="bold" />
        </button>
      </header>

      {/* Mode Switcher: Manual Brew vs Espresso */}
      <div className={styles.modeTabs} role="tablist" aria-label="Pilih metode seduh">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'brew'}
          className={`${styles.modeTab} ${mode === 'brew' ? styles.modeTabActive : ''}`}
          onClick={() => handleModeChange('brew')}
        >
          <DropIcon size={16} weight="bold" />
          <span>Manual Brew</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'espresso'}
          className={`${styles.modeTab} ${mode === 'espresso' ? styles.modeTabActive : ''}`}
          onClick={() => handleModeChange('espresso')}
        >
          <CoffeeIcon size={16} weight="bold" />
          <span>Espresso</span>
        </button>
      </div>

      {/* 1. Peta Kompas Interaktif */}
      <section className={styles.compassCard} aria-label="Peta rasa interaktif">
        <div className={styles.compassHeader}>
          <span className={styles.compassPrompt}>
            Ketuk atau geser titik sesuai rasa kopi yang kamu cicipi
          </span>
        </div>

        <div className={styles.svgWrapper}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className={styles.compassSvg}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="application"
            aria-label="Radar rasa kopi. Kiri under-extracted, kanan over-extracted, atas strong, bawah weak."
          >
            <defs>
              <marker
                id="compass-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className={styles.arrowHead} />
              </marker>
            </defs>

            {/* Lingkaran luar & ring bantu */}
            <circle cx={CENTER} cy={CENTER} r={OUTER_RADIUS} className={styles.outerCircle} />
            <circle cx={CENTER} cy={CENTER} r={OUTER_RADIUS * 0.68} className={styles.midCircle} />

            {/* Garis sumbu utama & diagonal */}
            <line
              x1={CENTER - OUTER_RADIUS}
              y1={CENTER}
              x2={CENTER + OUTER_RADIUS}
              y2={CENTER}
              className={styles.axisLine}
            />
            <line
              x1={CENTER}
              y1={CENTER - OUTER_RADIUS}
              x2={CENTER}
              y2={CENTER + OUTER_RADIUS}
              className={styles.axisLine}
            />
            <line
              x1={CENTER - OUTER_RADIUS * 0.707}
              y1={CENTER - OUTER_RADIUS * 0.707}
              x2={CENTER + OUTER_RADIUS * 0.707}
              y2={CENTER + OUTER_RADIUS * 0.707}
              className={styles.diagLine}
            />
            <line
              x1={CENTER + OUTER_RADIUS * 0.707}
              y1={CENTER - OUTER_RADIUS * 0.707}
              x2={CENTER - OUTER_RADIUS * 0.707}
              y2={CENTER + OUTER_RADIUS * 0.707}
              className={styles.diagLine}
            />

            {/* Zona Hijau (Sweet Spot / Balanced) */}
            <circle cx={CENTER} cy={CENTER} r={GREEN_RADIUS} className={styles.greenZone} />
            <text x={CENTER} y={CENTER - 2} textAnchor="middle" className={styles.centerLabel}>
              Balanced
            </text>
            <text x={CENTER} y={CENTER + 11} textAnchor="middle" className={styles.centerSubLabel}>
              Sweet Spot
            </text>

            {/* Label Sumbu 4 Arah */}
            <text x={CENTER} y={22} textAnchor="middle" className={styles.axisTitle}>
              STRONG (Pekat)
            </text>
            <text x={CENTER} y={SVG_SIZE - 12} textAnchor="middle" className={styles.axisTitle}>
              WEAK (Encer)
            </text>
            <text x={14} y={CENTER - 6} textAnchor="start" className={styles.axisSide}>
              UNDER
            </text>
            <text x={14} y={CENTER + 8} textAnchor="start" className={styles.axisSideSub}>
              Asam
            </text>
            <text x={SVG_SIZE - 14} y={CENTER - 6} textAnchor="end" className={styles.axisSide}>
              OVER
            </text>
            <text x={SVG_SIZE - 14} y={CENTER + 8} textAnchor="end" className={styles.axisSideSub}>
              Pahit
            </text>

            {/* Penanda rasa referensi pada peta */}
            <text x={CENTER - 68} y={CENTER - 48} textAnchor="middle" className={styles.mapWord}>
              Salty
            </text>
            <text x={CENTER + 68} y={CENTER - 48} textAnchor="middle" className={styles.mapWord}>
              Dry
            </text>
            <text x={CENTER - 68} y={CENTER + 56} textAnchor="middle" className={styles.mapWord}>
              Watery
            </text>
            <text x={CENTER + 66} y={CENTER + 56} textAnchor="middle" className={styles.mapWord}>
              Astringent
            </text>

            {/* Garis Panah Arah Menuju Zona Hijau */}
            {showGuideArrow && (
              <line
                x1={pinX}
                y1={pinY}
                x2={arrowEndX}
                y2={arrowEndY}
                className={styles.guideArrow}
                markerEnd="url(#compass-arrow)"
              />
            )}

            {/* Pin Posisi Rasa Terpilih */}
            <circle
              cx={pinX}
              cy={pinY}
              r={15}
              className={recommendation.isBalanced ? styles.pinHaloBalanced : styles.pinHalo}
            />
            <circle
              cx={pinX}
              cy={pinY}
              r={8}
              className={recommendation.isBalanced ? styles.pinDotBalanced : styles.pinDot}
            />
          </svg>
        </div>

        {/* Pilihan Rasa Cepat (Chips) */}
        <div className={styles.presetSection}>
          <span className={styles.presetTitle}>Atau pilih rasa yang paling terasa:</span>
          <div className={styles.presetGrid}>
            {presets.map((preset) => {
              const isSelected = activePresetId === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`${styles.flavorChip} ${isSelected ? styles.flavorChipActive : ''}`}
                  onClick={() => handleSelectPreset(preset)}
                  aria-pressed={isSelected}
                >
                  <span className={styles.flavorChipMain}>{preset.label}</span>
                  <span className={styles.flavorChipSub}>{preset.hint}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 2. Kartu Rekomendasi Aksi */}
      <section
        className={`${styles.resultCard} ${recommendation.isBalanced ? styles.resultCardBalanced : ''}`}
        aria-live="polite"
      >
        <div className={styles.resultHeader}>
          <div className={styles.resultStatusRow}>
            {recommendation.isBalanced ? (
              <CheckCircleIcon size={18} weight="fill" className={styles.resultIconBalanced} />
            ) : (
              <CompassIcon size={18} weight="bold" className={styles.resultIcon} />
            )}
            <h2 className={styles.resultTitle}>{recommendation.statusLabel}</h2>
          </div>

          <div className={styles.directionPills}>
            {recommendation.directions.map((dir) => (
              <span
                key={dir}
                className={`${styles.directionPill} ${recommendation.isBalanced ? styles.directionPillBalanced : ''}`}
              >
                {dir}
              </span>
            ))}
          </div>
        </div>

        <ol className={styles.stepList}>
          {recommendation.steps.map((step, idx) => (
            <li key={idx} className={styles.stepItem}>
              <span className={styles.stepNum}>{idx + 1}</span>
              <span className={styles.stepText}>{step}</span>
            </li>
          ))}
        </ol>

        <div className={styles.tipBox}>
          <LightbulbIcon size={15} weight="fill" className={styles.tipIcon} />
          <p className={styles.tipText}>{recommendation.tip}</p>
        </div>
      </section>

      {/* 3. Ringkasan Arah Kompas */}
      <section className={otherStyles.groupSection}>
        <h2 className={otherStyles.groupLabel}>
          Panduan Arah ({mode === 'brew' ? 'Manual Brew' : 'Espresso'})
        </h2>
        <div className={styles.legendGrid}>
          {legendItems.map((item) => (
            <div key={item.title} className={styles.legendItem}>
              <span className={styles.legendTitle}>{item.title}</span>
              <span className={styles.legendDetail}>{item.detail}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
