import { useState, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  XIcon,
  CaretRightIcon,
  DropIcon,
  CompassIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { TeknikBrew } from '../../db/types'
import { Button, Input } from '../../components/ui'
import { SkeletonList } from '../../components/Skeleton'
import { EmptyState } from '../../components/EmptyState'
import styles from './BrewPage.module.css'

function formatDetik(detik: number): string {
  const m = Math.floor(detik / 60)
  const s = Math.floor(detik % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function BrewPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMetodeId, setFilterMetodeId] = useState<string>(() => {
    return sessionStorage.getItem('gb-brew-active-metode') || 'semua'
  })

  const handleSelectMetode = (id: string) => {
    setFilterMetodeId(id)
    sessionStorage.setItem('gb-brew-active-metode', id)
  }

  // Live Queries
  const recipes = useLiveQuery(() => db.teknikBrew.toArray())
  const metodeList = useLiveQuery(() => db.metodeBrew.toArray())

  const hasRecipes = Boolean(recipes && recipes.length > 0)

  // Saring metode yang memang memiliki catatan resep di database
  const activeMethods = useMemo(() => {
    if (!recipes || !metodeList) return []
    const methodIdsWithRecipes = new Set(recipes.map((r) => r.metodeId))
    return metodeList.filter((m) => methodIdsWithRecipes.has(m.id))
  }, [recipes, metodeList])

  // Filter resep berdasarkan pencarian & metode
  const filteredRecipes = useMemo(() => {
    if (!recipes) return []
    const q = searchQuery.trim().toLowerCase()

    return recipes.filter((r) => {
      const matchMetode = filterMetodeId === 'semua' || r.metodeId === filterMetodeId
      if (!matchMetode) return false

      if (!q) return true
      const namaMatch = r.nama.toLowerCase().includes(q)
      const tastingMatch = r.tastingNotes?.toLowerCase().includes(q) || false
      const catatanMatch = r.catatan?.toLowerCase().includes(q) || false
      const m = metodeList?.find((item) => item.id === r.metodeId)
      const metodeMatch = m?.nama.toLowerCase().includes(q) || false

      return namaMatch || tastingMatch || catatanMatch || metodeMatch
    })
  }, [recipes, searchQuery, filterMetodeId, metodeList])

  return (
    <div className={styles.container}>
      {/* Header Utama: Jika ada data, tampilkan tombol Catat di kanan. Jika kosong, cukup judul & subjudul */}
      <header className={styles.headerRow}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Pour</h1>
          <p className={styles.subtitle}>Catatan resep & metode pouring</p>
        </div>
        <div className={styles.headerAction}>
          <button
            type="button"
            className={styles.compassQuickBtn}
            onClick={() => navigate('/other/compass?mode=brew')}
            aria-label="Buka Brew Compass Manual Brew"
            title="Brew Compass"
          >
            <CompassIcon size={18} weight="bold" />
          </button>
          {hasRecipes && (
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => navigate('/brew/baru')}
              title="Tambah Catatan Pouring Baru"
            >
              <PlusIcon size={16} weight="bold" />
              <span>Catat</span>
            </Button>
          )}
        </div>
      </header>

      {/* Kondisi 1: Sedang memuat data dari IndexedDB (Skeleton Shimmer) */}
      {!recipes ? (
        <SkeletonList count={3} />
      ) : recipes.length === 0 ? (
        /* Kondisi 2: Data Benar-benar Kosong di Database */
        <EmptyState
          icon={DropIcon}
          title="Belum Ada Catatan Pouring"
          description="Catat resep seduh manual, rasio air, suhu, dan interval tuangan pertamamu."
          actionLabel="Catat"
          actionIcon={PlusIcon}
          onAction={() => navigate('/brew/baru')}
        />
      ) : (
        /* Kondisi 3: Ada Data -> Tampilkan Search, Filter Metode Kecil, dan Listview */
        <>
          {/* Kolom Pencarian Kecil & Ringkas */}
          <div className={styles.searchWrapper}>
            <MagnifyingGlassIcon size={16} weight="bold" className={styles.searchIcon} />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari resep atau metode…"
              className={styles.searchInput}
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={() => setSearchQuery('')}
                aria-label="Hapus kata kunci pencarian"
              >
                <XIcon size={13} weight="bold" />
              </button>
            )}
          </div>

          {/* Filter Metode Kecil (Horizontal Chips) */}
          <nav className={styles.filterBar} aria-label="Filter metode pouring">
            <button
              type="button"
              className={`${styles.filterChip} ${filterMetodeId === 'semua' ? styles.filterChipActive : ''}`}
              onClick={() => handleSelectMetode('semua')}
            >
              <span>Semua</span>
              <span className={styles.filterChipBadge}>{recipes.length}</span>
            </button>
            {activeMethods.map((m) => {
              const count = recipes.filter((r) => r.metodeId === m.id).length
              const isSelected = filterMetodeId === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`${styles.filterChip} ${isSelected ? styles.filterChipActive : ''}`}
                  onClick={() => handleSelectMetode(m.id)}
                >
                  <span>{m.nama}</span>
                  <span className={styles.filterChipBadge}>{count}</span>
                </button>
              )
            })}
          </nav>

          {/* Listview Catatan Metode Pouring */}
          {filteredRecipes.length === 0 ? (
            <EmptyState
              icon={MagnifyingGlassIcon}
              title="Catatan Tidak Ditemukan"
              description="Tidak ada catatan pouring yang cocok dengan filter atau kata kunci pencarian."
              secondaryLabel="Reset"
              onSecondaryAction={() => {
                setSearchQuery('')
                handleSelectMetode('semua')
              }}
            />
          ) : (
            <div className={styles.recipeList}>
              {filteredRecipes.map((r: TeknikBrew) => {
                const m = metodeList?.find((item) => item.id === r.metodeId)
                const maxAir = r.langkah.reduce((max, l) => Math.max(max, l.targetAirGram || 0), 0)
                const rasio = r.doseGram > 0 && maxAir > 0 ? (maxAir / r.doseGram).toFixed(1) : '-'
                const totalDurasi = r.langkah[r.langkah.length - 1]?.mulaiDetik || 0

                return (
                  <article
                    key={r.id}
                    className={styles.recipeCard}
                    onClick={() => navigate(`/pour/${r.id}`)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Buka detail resep ${r.nama}`}
                  >
                    <div className={styles.cardHeader}>
                      <div className={styles.cardHeaderInfo}>
                        <h2 className={styles.recipeName}>{r.nama}</h2>
                      </div>
                      <div className={styles.cardBadges}>
                        <span className={styles.methodTag}>{m?.nama || 'Pour'}</span>
                        <span className={styles.ratioPill}>
                          1:{rasio}
                        </span>
                      </div>
                    </div>

                    {/* Quick Metrics Strip */}
                    <div className={styles.metricsStrip}>
                      <div className={styles.metricItem}>
                        <span className={styles.metricLabel}>Dose → Air</span>
                        <span className={styles.metricValue}>
                          {r.doseGram}g → {maxAir}g
                        </span>
                      </div>
                      <div className={styles.metricDivider} />
                      <div className={styles.metricItem}>
                        <span className={styles.metricLabel}>Suhu</span>
                        <span className={styles.metricValue}>{r.suhu}°C</span>
                      </div>
                      <div className={styles.metricDivider} />
                      <div className={styles.metricItem}>
                        <span className={styles.metricLabel}>Waktu</span>
                        <span className={styles.metricValue}>~{formatDetik(totalDurasi)}</span>
                      </div>
                    </div>

                    {/* Card Footer: Step count summary & View Detail Indicator */}
                    <div className={styles.cardFooter}>
                      <span className={styles.stepSummary}>
                        <DropIcon size={14} weight="fill" style={{ color: 'var(--accent)' }} />
                        {r.langkah.length} tahapan pouring
                      </span>
                      <span className={styles.chevronLink}>
                        Detail
                        <CaretRightIcon size={13} weight="bold" />
                      </span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
