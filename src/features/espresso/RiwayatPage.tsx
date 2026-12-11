import { useState, useEffect, useMemo, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router'
import {
  BookmarkSimpleIcon,
  CopyIcon,
  TrashIcon,
  PlusIcon,
  PencilSimpleIcon,
  CalendarBlankIcon,
  CoffeeIcon,
  CompassIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { Ekstraksi } from '../../db/types'
import { Button } from '../../components/ui'
import { SkeletonList } from '../../components/Skeleton'
import { EmptyState } from '../../components/EmptyState'
import { useDialog } from '../../components/dialog'
import { klasifikasiEkstraksi } from '../../lib/kategoriEkstraksi'
import {
  formatHeaderGrupHari,
  formatChipHari,
  formatJamMenit,
  getKeyTanggal,
  pangkasRiwayat7HariTerakhir,
} from '../../lib/riwayatStorage'
import { EditKalibrasiModal } from './EditKalibrasiModal'
import styles from './RiwayatPage.module.css'

const CHUNK_SIZE = 8 // Jumlah shot dimuat per batch untuk lazy loading

interface GroupRiwayat {
  key: string
  timestamp: number
  shots: Ekstraksi[]
}

export function RiwayatPage() {
  const navigate = useNavigate()
  const dialog = useDialog()
  const sentinelRef = useRef<HTMLDivElement>(null)

  const [editingShot, setEditingShot] = useState<Ekstraksi | null>(null)
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() => {
    return sessionStorage.getItem('gb-riwayat-active-day') || 'all'
  })
  const [visibleLimit, setVisibleLimit] = useState<number>(CHUNK_SIZE)

  const extractions = useLiveQuery(() => db.ekstraksi.orderBy('waktu').reverse().toArray())
  const beansList = useLiveQuery(() => db.beans.toArray())
  const mesins = useLiveQuery(() => db.mesin.toArray())
  const grinders = useLiveQuery(() => db.grinder.toArray())
  const baristas = useLiveQuery(() => db.barista.toArray())

  useEffect(() => {
    pangkasRiwayat7HariTerakhir()
  }, [])

  // Group shots by calendar date (Option B)
  const dateGroups = useMemo(() => {
    if (!extractions) return []
    const map = new Map<string, GroupRiwayat>()

    for (const ex of extractions) {
      const key = getKeyTanggal(ex.waktu)
      if (!map.has(key)) {
        map.set(key, { key, timestamp: ex.waktu, shots: [] })
      }
      map.get(key)!.shots.push(ex)
    }

    return Array.from(map.values())
  }, [extractions])

  // Filter berdasarkan hari terpilih
  const filteredDateGroups = useMemo(() => {
    if (selectedDayKey === 'all') return dateGroups
    return dateGroups.filter((g) => g.key === selectedDayKey)
  }, [dateGroups, selectedDayKey])

  // Total shot sesuai filter aktif
  const totalMatchingShots = useMemo(() => {
    return filteredDateGroups.reduce((acc, g) => acc + g.shots.length, 0)
  }, [filteredDateGroups])

  // Progressive batch / lazy loading slicing
  const visibleGroups = useMemo(() => {
    let remaining = visibleLimit
    const result: GroupRiwayat[] = []

    for (const group of filteredDateGroups) {
      if (remaining <= 0) break
      const visibleShots = group.shots.slice(0, remaining)
      if (visibleShots.length > 0) {
        result.push({
          ...group,
          shots: visibleShots,
        })
        remaining -= visibleShots.length
      }
    }
    return result
  }, [filteredDateGroups, visibleLimit])

  // Lazy loading observer saat scroll mendekati bawah
  useEffect(() => {
    if (!sentinelRef.current) return
    if (visibleLimit >= totalMatchingShots) return

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first && first.isIntersecting) {
          setVisibleLimit((prev) => Math.min(prev + CHUNK_SIZE, totalMatchingShots))
        }
      },
      { rootMargin: '250px 0px', threshold: 0.05 }
    )

    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [visibleLimit, totalMatchingShots])

  const handleSelectDay = (key: string) => {
    setSelectedDayKey(key)
    sessionStorage.setItem('gb-riwayat-active-day', key)
    setVisibleLimit(CHUNK_SIZE)
  }

  const handleUlangiShot = (ex: Ekstraksi) => {
    sessionStorage.setItem('gb-draft-shot', JSON.stringify(ex))
    dialog.toast.info('Parameter dimuat ke formulir Dial-in')
    navigate('/dial-in/baru')
  }

  const handleToggleAcuan = async (ex: Ekstraksi) => {
    const baru = !ex.acuan
    await db.ekstraksi.update(ex.id, { acuan: baru })
    dialog.toast.info(baru ? 'Ditandai sebagai shot acuan' : 'Status shot acuan dicabut')
  }

  const handleDeleteShot = async (ex: Ekstraksi) => {
    const confirmed = await dialog.confirm({
      title: 'Hapus Riwayat Shot',
      pesan: 'Hapus catatan shot kalibrasi ini secara permanen?',
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.ekstraksi.delete(ex.id)
      dialog.toast.success('Catatan kalibrasi berhasil dihapus')
    }
  }

  return (
    <div className={styles.container}>
      {/* Header Halaman Utama: Daftar Kalibrasi */}
      <header className={styles.topBar}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Daftar Kalibrasi</h1>
          <p className={styles.subtitle}>
            {extractions ? `${extractions.length} shot dalam 7 hari terakhir` : 'Memuat data…'}
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.compassQuickBtn}
            onClick={() => navigate('/other/compass?mode=espresso')}
            aria-label="Buka Brew Compass Espresso"
            title="Brew Compass Espresso"
          >
            <CompassIcon size={18} weight="bold" />
          </button>
          {extractions && extractions.length > 0 && (
            <Link to="/dial-in/baru">
              <Button varian="primary" ukuran="small">
                <PlusIcon size={16} weight="bold" />
                <span>Catat</span>
              </Button>
            </Link>
          )}
        </div>
      </header>

      {/* Filter Hari (Horizontal Chips) */}
      {dateGroups.length > 0 && (
        <nav className={styles.filterBar} aria-label="Filter berdasarkan hari">
          <button
            type="button"
            className={`${styles.filterChip} ${selectedDayKey === 'all' ? styles.filterChipActive : ''}`}
            onClick={() => handleSelectDay('all')}
          >
            <span>Semua</span>
            <span className={styles.filterChipBadge}>{extractions?.length || 0}</span>
          </button>
          {dateGroups.map((group) => {
            const isSelected = selectedDayKey === group.key
            const label = formatChipHari(group.timestamp)
            return (
              <button
                key={group.key}
                type="button"
                className={`${styles.filterChip} ${isSelected ? styles.filterChipActive : ''}`}
                onClick={() => handleSelectDay(group.key)}
              >
                <span>{label}</span>
                <span className={styles.filterChipBadge}>{group.shots.length}</span>
              </button>
            )
          })}
        </nav>
      )}

      {/* History List */}
      {!extractions ? (
        <SkeletonList count={4} />
      ) : extractions.length === 0 ? (
        <EmptyState
          icon={CoffeeIcon}
          title="Belum Ada Catatan Dial-in"
          description="Catat kalibrasi rasio, dose, yield, dan waktu ekstraksi espresso pertamamu."
          actionLabel="Catat"
          actionIcon={PlusIcon}
          actionTo="/dial-in/baru"
        />
      ) : visibleGroups.length === 0 ? (
        <EmptyState
          icon={CalendarBlankIcon}
          title="Tidak Ada Catatan"
          description="Tidak ada catatan kalibrasi espresso pada hari yang dipilih."
          secondaryLabel="Semua"
          onSecondaryAction={() => handleSelectDay('all')}
        />
      ) : (
        <div className={styles.historyList}>
          {visibleGroups.map((group) => (
            <section key={group.key} className={styles.dateGroup}>
              <div className={styles.dateGroupHeader}>
                <div className={styles.dateGroupTitle}>
                  <CalendarBlankIcon size={16} weight="bold" />
                  <span>{formatHeaderGrupHari(group.timestamp)}</span>
                </div>
                <div className={styles.dateGroupActions}>
                  <span className={styles.dateGroupBadge}>
                    {group.shots.length} shot
                  </span>
                </div>
              </div>

              {group.shots.map((ex, idx) => {
                const shotNumber = group.shots.length - idx
                const b = beansList?.find((item) => item.id === ex.beansId)
                const m = mesins?.find((item) => item.id === ex.mesinId)
                const g = grinders?.find((item) => item.id === ex.grinderId)
                const bar = baristas?.find((item) => item.id === ex.baristaId)
                const r = ex.doseGram > 0 ? (ex.yieldGram / ex.doseGram).toFixed(1) : '-'
                const rNum = ex.doseGram > 0 ? ex.yieldGram / ex.doseGram : 0
                const infoKategori = klasifikasiEkstraksi(rNum)

                return (
                  <article
                    key={ex.id}
                    className={styles.historyCard}
                    onClick={() => navigate(`/dial-in/riwayat/${ex.id}`)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Lihat detail shot #${shotNumber}`}
                  >
                    <div className={styles.cardTop}>
                      <div className={styles.cardTopInfo}>
                        <h2 className={styles.beansName}>
                          Shot #{shotNumber} • {formatJamMenit(ex.waktu)}
                        </h2>
                        <p className={styles.shotMeta}>
                          {b?.nama || 'Espresso'} {bar ? `• ${bar.nama}` : ''}
                        </p>
                      </div>

                      <div className={styles.cardTopBadges}>
                        <span
                          className={styles.kategoriBadge}
                          style={{ color: infoKategori.warna, backgroundColor: infoKategori.bgWarna }}
                        >
                          {infoKategori.kategori}
                        </span>
                        <span className={styles.ratioPill}>
                          1:{r}
                        </span>
                        {ex.acuan && (
                          <span className={styles.acuanPill}>
                            <BookmarkSimpleIcon size={12} weight="fill" />
                            Acuan
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Metrics Horizontal Strip */}
                    <div className={styles.metricsStrip}>
                      <div className={styles.metricItem}>
                        <span className={styles.metricLabel}>Dose → Yield</span>
                        <span className={styles.metricValue}>
                          {ex.doseGram}g → {ex.yieldGram}g
                        </span>
                      </div>
                      <div className={styles.metricDivider} />
                      <div className={styles.metricItem}>
                        <span className={styles.metricLabel}>Waktu</span>
                        <span className={styles.metricValue}>{ex.durasiDetik}s</span>
                      </div>
                      {ex.grindSetting && (
                        <>
                          <div className={styles.metricDivider} />
                          <div className={styles.metricItem}>
                            <span className={styles.metricLabel}>Dial</span>
                            <span className={styles.metricValue}>{ex.grindSetting}</span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Tasting Notes */}
                    {ex.rasa && (
                      <p className={styles.tastingNote}>
                        "{ex.rasa}"
                      </p>
                    )}

                    {/* Technical / Equipment notes if available */}
                    {(m?.nama || ex.catatan) && (
                      <p className={styles.technicalMeta}>
                        {m?.nama && <span>{m.nama}{g ? ` • ${g.nama}` : ''}</span>}
                        {m?.nama && ex.catatan && ' • '}
                        {ex.catatan && <span>{ex.catatan}</span>}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className={styles.actionsRow} onClick={(e) => e.stopPropagation()}>
                      <Button
                        type="button"
                        varian="secondary"
                        ukuran="small"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleUlangiShot(ex)
                        }}
                        title="Muat parameter shot ini ke formulir Dial-in"
                      >
                        <CopyIcon size={15} weight="bold" />
                        Ulangi
                      </Button>

                      <div className={styles.actionIcons}>
                        <button
                          type="button"
                          className={styles.btnActionIcon}
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditingShot(ex)
                          }}
                          title="Edit parameter shot"
                          aria-label="Edit parameter shot"
                        >
                          <PencilSimpleIcon size={17} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.btnActionIcon} ${ex.acuan ? styles.btnActionIconActive : ''}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleToggleAcuan(ex)
                          }}
                          title={ex.acuan ? 'Hapus status acuan' : 'Jadikan shot acuan'}
                          aria-label="Tandai acuan"
                        >
                          <BookmarkSimpleIcon size={18} weight={ex.acuan ? 'fill' : 'regular'} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.btnActionIcon} ${styles.btnActionIconDanger}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteShot(ex)
                          }}
                          title="Hapus riwayat shot"
                          aria-label="Hapus riwayat shot"
                        >
                          <TrashIcon size={18} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </section>
          ))}

          {/* Lazy Loading Sentinel & Status */}
          {visibleLimit < totalMatchingShots && (
            <>
              <div ref={sentinelRef} className={styles.sentinel} />
              <div className={styles.lazyLoadingFooter}>
                <div className={styles.spinnerIcon} />
                <span>Memuat data berikutnya… ({visibleLimit} dari {totalMatchingShots})</span>
              </div>
            </>
          )}

          {visibleLimit >= totalMatchingShots && totalMatchingShots > CHUNK_SIZE && (
            <p className={styles.allLoadedText}>Semua {totalMatchingShots} shot telah dimuat</p>
          )}
        </div>
      )}

      {/* Edit Shot Modal */}
      {editingShot && beansList && mesins && baristas && (
        <EditKalibrasiModal
          isOpen={Boolean(editingShot)}
          onClose={() => setEditingShot(null)}
          shot={editingShot}
          beansList={beansList}
          mesins={mesins}
          grinders={grinders || []}
          baristas={baristas}
        />
      )}
    </div>
  )
}

