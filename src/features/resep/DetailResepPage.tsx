import { useState, useMemo, useRef, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftIcon,
  PencilSimpleIcon,
  TrashIcon,
  CopyIcon,
  SnowflakeIcon,
  FireIcon,
  ListChecksIcon,
  ListNumbersIcon,
  LightbulbIcon,
  SlidersHorizontalIcon,
  ArrowCounterClockwiseIcon,
  MinusIcon,
  PlusIcon,
  CheckIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { ResepMenu } from '../../db/types'
import { Button } from '../../components/ui'
import { Skeleton } from '../../components/Skeleton'
import { useDialog } from '../../components/dialog'
import { triggerHaptic } from '../../lib/haptic'
import {
  parseTakaran,
  formatAngkaTakaran,
  formatScaledTakaran,
  parseInputAngka,
  formatSkalaBadge,
} from './skalaTakaran'
import styles from './DetailResepPage.module.css'

const PRESET_SKALA = [0.5, 1, 1.5, 2] as const

function getSmartStep(currentValue: number): number {
  if (currentValue < 1) return 0.1
  if (currentValue < 5) return 0.5
  return 1
}

export function DetailResepPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const resep = useLiveQuery(
    async () => (id ? ((await db.resepMenu.get(id)) ?? null) : null),
    [id],
  )

  // State adjustment resep sementara (hanya di memori, tidak disimpan ke database)
  const [adjustState, setAdjustState] = useState<{
    recipeId: string | undefined
    scaleFactor: number
    anchorIndex: number | null
    editingIndex: number | null
    draftValue: string
  }>({
    recipeId: id,
    scaleFactor: 1,
    anchorIndex: null,
    editingIndex: null,
    draftValue: '',
  })
  const editInputRef = useRef<HTMLInputElement>(null)

  const isSameRecipe = adjustState.recipeId === id
  const scaleFactor = isSameRecipe ? adjustState.scaleFactor : 1
  const anchorIndex = isSameRecipe ? adjustState.anchorIndex : null
  const editingIndex = isSameRecipe ? adjustState.editingIndex : null
  const draftValue = isSameRecipe ? adjustState.draftValue : ''

  // Fokus & blok teks otomatis saat membuka input takaran bahan
  useEffect(() => {
    if (editingIndex !== null && editInputRef.current) {
      editInputRef.current.focus()
      editInputRef.current.select()
    }
  }, [editingIndex])

  const parsedBahan = useMemo(() => {
    if (!resep) return []
    return resep.bahan.map((item) => parseTakaran(item.takaran))
  }, [resep])

  const hasScalableBahan = useMemo(
    () => parsedBahan.some((p) => p.scalable),
    [parsedBahan],
  )

  const isAdjusted = Math.abs(scaleFactor - 1) >= 0.001

  const displayedBahan = useMemo(() => {
    if (!resep) return []
    return resep.bahan.map((item, idx) => {
      const parsed = parsedBahan[idx]
      if (!parsed || !parsed.scalable || !isAdjusted) {
        return { ...item, takaranTampil: item.takaran || '-' }
      }
      return {
        ...item,
        takaranTampil: formatScaledTakaran(parsed, scaleFactor),
      }
    })
  }, [resep, parsedBahan, isAdjusted, scaleFactor])

  const handleOpenEditTakaran = (index: number) => {
    const parsed = parsedBahan[index]
    if (!parsed || !parsed.scalable) return
    triggerHaptic('light')
    const currentVal = parsed.value * scaleFactor
    setAdjustState({
      recipeId: id,
      scaleFactor,
      editingIndex: index,
      anchorIndex: index,
      draftValue: formatAngkaTakaran(currentVal, parsed.usesComma),
    })
  }

  const handleDraftChange = (index: number, raw: string) => {
    // Izinkan angka, titik, dan koma saja
    if (raw !== '' && !/^\d*[.,]?\d*$/.test(raw)) return

    const parsed = parsedBahan[index]
    if (!parsed || !parsed.scalable) {
      setAdjustState((prev) => ({ ...prev, recipeId: id, draftValue: raw }))
      return
    }

    const num = parseInputAngka(raw)
    if (num !== null) {
      const nextScale = num / parsed.value
      setAdjustState({
        recipeId: id,
        scaleFactor: Math.abs(nextScale - 1) < 0.0005 ? 1 : nextScale,
        anchorIndex: index,
        editingIndex: index,
        draftValue: raw,
      })
    } else {
      setAdjustState((prev) => ({
        ...prev,
        recipeId: id,
        editingIndex: index,
        draftValue: raw,
      }))
    }
  }

  const handleStepAdjust = (index: number, direction: -1 | 1) => {
    const parsed = parsedBahan[index]
    if (!parsed || !parsed.scalable) return
    triggerHaptic('light')

    const activeNum = parseInputAngka(draftValue) ?? parsed.value * scaleFactor
    const step = getSmartStep(activeNum)
    const minVal = step < 1 ? 0.1 : 1
    const nextVal = Math.max(minVal, Number((activeNum + direction * step).toFixed(2)))
    const nextScale = nextVal / parsed.value

    setAdjustState({
      recipeId: id,
      scaleFactor: Math.abs(nextScale - 1) < 0.0005 ? 1 : nextScale,
      anchorIndex: index,
      editingIndex: index,
      draftValue: formatAngkaTakaran(nextVal, parsed.usesComma),
    })
  }

  const handleCloseEditTakaran = () => {
    setAdjustState((prev) => ({
      ...prev,
      recipeId: id,
      editingIndex: null,
      draftValue: '',
    }))
  }

  const handleSelectPreset = (preset: number) => {
    triggerHaptic('light')
    setAdjustState({
      recipeId: id,
      scaleFactor: preset,
      anchorIndex: null,
      editingIndex: null,
      draftValue: '',
    })
  }

  const handleResetScale = () => {
    triggerHaptic('light')
    setAdjustState({
      recipeId: id,
      scaleFactor: 1,
      anchorIndex: null,
      editingIndex: null,
      draftValue: '',
    })
  }

  if (resep === undefined) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'calc(var(--space-4) + env(safe-area-inset-top, 0px)) var(--space-2) var(--space-2)' }}>
          <Skeleton width="40%" height="24px" />
          <Skeleton width="100%" height="110px" radius="var(--radius-card)" />
          <Skeleton width="100%" height="180px" radius="var(--radius-card)" />
        </div>
      </div>
    )
  }

  if (resep === null) {
    return (
      <div className={styles.container} style={{ paddingTop: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }}>
        <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
            Resep tidak ditemukan atau telah dihapus.
          </p>
          <Link to="/resep">
            <Button varian="secondary">Kembali</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleDelete = async () => {
    triggerHaptic('warning')
    const confirmed = await dialog.confirm({
      title: 'Hapus Resep',
      pesan: `Hapus resep "${resep.nama}" dari daftar menu bar? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Hapus',
      varian: 'danger',
    })

    if (confirmed) {
      await db.resepMenu.delete(resep.id)
      triggerHaptic('success')
      dialog.toast.success(`Resep "${resep.nama}" dihapus`)
      navigate('/resep')
    }
  }

  const handleDuplicate = async () => {
    triggerHaptic('medium')
    const confirmed = await dialog.confirm({
      title: 'Duplikat Resep',
      pesan: `Buat salinan baru dari resep "${resep.nama}"?`,
      confirmText: 'Duplikat',
      cancelText: 'Batal',
    })

    if (!confirmed) return

    try {
      const newId = crypto.randomUUID()
      const duplicatedRecipe: ResepMenu = {
        ...resep,
        id: newId,
        nama: `${resep.nama} (Salinan)`,
        bahan: resep.bahan.map((b) => ({ ...b })),
        langkah: resep.langkah ? [...resep.langkah] : undefined,
        dibuatPada: Date.now(),
        updatedAt: Date.now(),
      }

      await db.resepMenu.add(duplicatedRecipe)
      triggerHaptic('success')
      dialog.toast.success(`Resep "${duplicatedRecipe.nama}" berhasil dibuat`)
      navigate(`/resep/${newId}`)
    } catch (err) {
      console.error('Gagal menduplikasi resep menu:', err)
      dialog.toast.error('Gagal menduplikasi resep')
    }
  }

  const renderSuhuBadge = () => {
    if (resep.suhuSaji === 'dingin') {
      return (
        <span className={styles.heroSuhuBadge}>
          <SnowflakeIcon size={13} weight="bold" color="var(--info, #38bdf8)" />
          <span>Dingin (Ice)</span>
        </span>
      )
    }
    if (resep.suhuSaji === 'panas') {
      return (
        <span className={styles.heroSuhuBadge}>
          <FireIcon size={13} weight="fill" color="var(--warning, #f59e0b)" />
          <span>Panas (Hot)</span>
        </span>
      )
    }
    return (
      <span className={styles.heroSuhuBadge}>
        <span>Panas / Dingin</span>
      </span>
    )
  }

  return (
    <div className={styles.container}>
      {/* 1. Top Bar Header */}
      <header className={styles.topBar}>
        <div className={styles.headerLeft}>
          <Link to="/resep" className={styles.backBtn} aria-label="Kembali ke Daftar Resep">
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <span className={styles.topBarTitle}>Detail Resep</span>
        </div>
      </header>

      {/* 2. Hero Drink Card */}
      <section className={styles.heroCard} aria-label="Informasi Utama Menu">
        <div className={styles.heroTopRow}>
          <span className={styles.heroCategoryBadge}>{resep.kategori}</span>
          {renderSuhuBadge()}
          {resep.gelasUkuran && (
            <span className={styles.heroCupBadge}>{resep.gelasUkuran}</span>
          )}
        </div>
        <h1 className={styles.heroTitle}>{resep.nama}</h1>
      </section>

      {/* 3. Komposisi Bahan & Takaran */}
      <section className={styles.sectionCard} aria-labelledby="heading-takaran">
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <ListChecksIcon size={18} weight="bold" className={styles.sectionIcon} />
            <h2 id="heading-takaran" className={styles.sectionTitle}>
              Bahan & Takaran
            </h2>
          </div>
          <div className={styles.sectionHeaderRight}>
            {isAdjusted && (
              <span className={styles.scaleBadge} aria-live="polite">
                {formatSkalaBadge(scaleFactor)}
              </span>
            )}
            <span className={styles.sectionBadge}>{resep.bahan.length} Bahan</span>
          </div>
        </div>

        {/* Bar Penyesuaian Takaran Langsung (Tanpa Simpan Data) */}
        {hasScalableBahan && (
          <div
            className={`${styles.adjustBar} ${isAdjusted ? styles.adjustBarActive : ''}`}
            aria-label="Penyesuaian takaran resep sementara"
          >
            <div className={styles.adjustTopRow}>
              <div className={styles.adjustInfo}>
                <SlidersHorizontalIcon size={15} weight="bold" className={styles.adjustIcon} />
                <span className={styles.adjustHint}>
                  {isAdjusted
                    ? anchorIndex !== null && resep.bahan[anchorIndex]
                      ? `Acuan: ${resep.bahan[anchorIndex].nama} • Sementara`
                      : `Skala ${formatSkalaBadge(scaleFactor)} • Sementara`
                    : 'Ketuk takaran bahan untuk menyesuaikan proporsi'}
                </span>
              </div>
              {isAdjusted && (
                <button
                  type="button"
                  className={styles.resetScaleBtn}
                  onClick={handleResetScale}
                  aria-label="Reset takaran ke asli"
                >
                  <ArrowCounterClockwiseIcon size={14} weight="bold" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className={styles.presetRow} role="group" aria-label="Skala cepat resep">
              {PRESET_SKALA.map((preset) => {
                const isActive = Math.abs(scaleFactor - preset) < 0.001
                return (
                  <button
                    key={preset}
                    type="button"
                    className={`${styles.presetBtn} ${isActive ? styles.presetBtnActive : ''}`}
                    onClick={() => handleSelectPreset(preset)}
                    aria-pressed={isActive}
                  >
                    {preset === 1 ? '1× Asli' : `${preset}×`}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className={styles.bahanList}>
          {displayedBahan.map((item, index) => {
            const parsed = parsedBahan[index]
            const isScalable = Boolean(parsed?.scalable)
            const isEditing = editingIndex === index
            const isAnchor = isAdjusted && anchorIndex === index
            const isDraftInvalid = isEditing && draftValue.trim() !== '' && parseInputAngka(draftValue) === null

            return (
              <div
                key={index}
                className={`${styles.bahanItem} ${isEditing ? styles.bahanItemEditing : ''} ${isAnchor ? styles.bahanItemAnchor : ''}`}
              >
                <div className={styles.bahanLeft}>
                  <span className={styles.bahanIndex}>{index + 1}</span>
                  <div className={styles.bahanTextGroup}>
                    <span className={styles.bahanNama}>{item.nama}</span>
                    {isAnchor && <span className={styles.anchorTag}>Acuan</span>}
                  </div>
                </div>

                {isEditing && parsed ? (
                  <div className={styles.inlineEditor}>
                    <button
                      type="button"
                      className={styles.stepAdjustBtn}
                      onClick={() => handleStepAdjust(index, -1)}
                      aria-label={`Kurangi takaran ${item.nama}`}
                    >
                      <MinusIcon size={14} weight="bold" />
                    </button>

                    <div className={`${styles.inlineInputWrap} ${isDraftInvalid ? styles.inlineInputInvalid : ''}`}>
                      <input
                        ref={editInputRef}
                        type="text"
                        inputMode="decimal"
                        className={styles.inlineInput}
                        value={draftValue}
                        onChange={(e) => handleDraftChange(index, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            e.preventDefault()
                            handleCloseEditTakaran()
                          }
                        }}
                        aria-label={`Takaran baru untuk ${item.nama}${parsed.unit ? ` dalam ${parsed.unit}` : ''}`}
                      />
                      {parsed.unit && <span className={styles.inlineUnit}>{parsed.unit}</span>}
                    </div>

                    <button
                      type="button"
                      className={styles.stepAdjustBtn}
                      onClick={() => handleStepAdjust(index, 1)}
                      aria-label={`Tambah takaran ${item.nama}`}
                    >
                      <PlusIcon size={14} weight="bold" />
                    </button>

                    <button
                      type="button"
                      className={styles.confirmEditBtn}
                      onClick={handleCloseEditTakaran}
                      aria-label={`Selesai ubah takaran ${item.nama}`}
                    >
                      <CheckIcon size={14} weight="bold" />
                    </button>
                  </div>
                ) : isScalable ? (
                  <button
                    type="button"
                    className={`${styles.takaranBtn} ${isAdjusted ? styles.takaranBtnAdjusted : ''}`}
                    onClick={() => handleOpenEditTakaran(index)}
                    aria-label={`Sesuaikan takaran ${item.nama}, saat ini ${item.takaranTampil}`}
                    title="Ketuk untuk ubah takaran bahan ini"
                  >
                    <span className={styles.takaranValue}>{item.takaranTampil}</span>
                    {isAdjusted && (
                      <span className={styles.takaranOriginal}>Asli: {item.takaran}</span>
                    )}
                  </button>
                ) : (
                  <span className={styles.takaranPill}>{item.takaran || '-'}</span>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* 4. Cara Pembuatan (Langkah Seduh) */}
      {resep.langkah && resep.langkah.length > 0 && (
        <section className={styles.sectionCard} aria-labelledby="heading-langkah">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <ListNumbersIcon size={18} weight="bold" className={styles.sectionIcon} />
              <h2 id="heading-langkah" className={styles.sectionTitle}>
                Cara Pembuatan
              </h2>
            </div>
            <span className={styles.sectionBadge}>{resep.langkah.length} Langkah</span>
          </div>

          <div className={styles.stepList}>
            {resep.langkah.map((step, idx) => (
              <div key={idx} className={styles.stepItem}>
                <span className={styles.stepNumber}>{idx + 1}</span>
                <p className={styles.stepText}>{step}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Catatan Barista */}
      {resep.catatan && (
        <section className={styles.noteCard} aria-labelledby="heading-catatan">
          <div className={styles.noteHeader}>
            <LightbulbIcon size={16} weight="fill" />
            <span id="heading-catatan">Catatan Barista</span>
          </div>
          <p className={styles.noteText}>{resep.catatan}</p>
        </section>
      )}

      {/* 6. Bottom Actions */}
      <div className={styles.bottomActions}>
        <Button
          type="button"
          varian="secondary"
          onClick={handleDuplicate}
          title="Duplikat Resep"
        >
          <CopyIcon size={16} weight="bold" />
          <span>Duplikat</span>
        </Button>
        <Button
          type="button"
          varian="secondary"
          onClick={() => {
            triggerHaptic('light')
            navigate(`/resep/edit/${resep.id}`)
          }}
          title="Edit Resep"
        >
          <PencilSimpleIcon size={16} weight="bold" />
          <span>Edit</span>
        </Button>
        <Button
          type="button"
          varian="danger"
          onClick={handleDelete}
          title="Hapus Resep"
        >
          <TrashIcon size={16} weight="bold" />
          <span>Hapus</span>
        </Button>
      </div>
    </div>
  )
}
