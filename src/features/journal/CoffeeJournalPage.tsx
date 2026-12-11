import { useState, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  XIcon,
  CoffeeBeanIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { CoffeeJournalEntry } from '../../db/types'
import { Button } from '../../components/ui'
import { SkeletonCardGrid } from '../../components/Skeleton'
import { EmptyState } from '../../components/EmptyState'
import styles from './CoffeeJournalPage.module.css'

const ITEMS_PER_PAGE = 18

function chunkIntoShelves(items: CoffeeJournalEntry[], cols = 3): CoffeeJournalEntry[][] {
  const rows: CoffeeJournalEntry[][] = []
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols))
  }
  return rows
}

function CoffeeBagPlaceholder({ nama }: { nama: string }) {
  const initial = (nama.trim()[0] || 'K').toUpperCase()
  return (
    <div className={styles.bagPlaceholder} aria-hidden="true">
      <div className={styles.bagSeal} />
      <div className={styles.bagLabelBox}>
        <span className={styles.bagInitial}>{initial}</span>
      </div>
    </div>
  )
}

export function CoffeeJournalPage() {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const [search, setSearch] = useState('')
  const [selectedRoast, setSelectedRoast] = useState<string>('Semua')
  const [currentPage, setCurrentPage] = useState(1)

  const entries = useLiveQuery(() =>
    db.coffeeJournal.orderBy('dibuatPada').reverse().toArray(),
  )

  const roastProfiles = useMemo(() => {
    if (!entries) return []
    const set = new Set<string>()
    for (const item of entries) {
      const p = item.profilRoasting?.trim()
      if (p) set.add(p)
    }
    return Array.from(set).sort()
  }, [entries])

  const filteredEntries = useMemo(() => {
    if (!entries) return []
    const q = search.trim().toLowerCase()
    return entries
      .filter((item) => {
        if (
          selectedRoast !== 'Semua' &&
          (item.profilRoasting || '').trim().toLowerCase() !== selectedRoast.toLowerCase()
        ) {
          return false
        }
        if (!q) return true
        return (
          item.namaBeans.toLowerCase().includes(q) ||
          item.roastery.toLowerCase().includes(q) ||
          (item.proses || '').toLowerCase().includes(q) ||
          (item.notes || '').toLowerCase().includes(q) ||
          (item.profilRoasting || '').toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const dateA = (a.tanggalBeli || '').trim()
        const dateB = (b.tanggalBeli || '').trim()
        if (dateA !== dateB) {
          return dateB.localeCompare(dateA)
        }
        return (b.dibuatPada || 0) - (a.dibuatPada || 0)
      })
  }, [entries, search, selectedRoast])

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedEntries = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredEntries.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredEntries, safePage])

  const shelfRows = useMemo(() => chunkIntoShelves(paginatedEntries, 3), [paginatedEntries])

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages))
    if (clamped === safePage) return
    setCurrentPage(clamped)
    containerRef.current?.closest('main')?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div ref={containerRef} className={styles.container}>
      {/* Sticky Top Header */}
      <header className={styles.topBar}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => navigate(-1)}
            aria-label="Kembali"
          >
            <ArrowLeftIcon size={20} weight="bold" />
          </button>
          <div className={styles.headerText}>
            <h1 className={styles.title}>Beans Journal</h1>
            <p className={styles.subtitle}>
              {entries ? `${entries.length} koleksi bungkus kopi` : 'Memuat etalase…'}
            </p>
          </div>
        </div>

        {entries && entries.length > 0 && (
          <Button
            varian="primary"
            ukuran="small"
            onClick={() => navigate('/journal/baru')}
            title="Tambah Koleksi Beans Baru"
          >
            <PlusIcon size={16} weight="bold" />
            <span>Tambah</span>
          </Button>
        )}
      </header>

      {/* Search & Filter (tampil jika sudah ada minimal 1 data) */}
      {entries && entries.length > 0 && (
        <>
          <div className={styles.searchWrapper}>
            <MagnifyingGlassIcon size={17} weight="bold" className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Cari beans, roastery, proses, notes..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setCurrentPage(1)
              }}
            />
            {search && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={() => {
                  setSearch('')
                  setCurrentPage(1)
                }}
                aria-label="Hapus pencarian"
              >
                <XIcon size={15} weight="bold" />
              </button>
            )}
          </div>

          {roastProfiles.length > 1 && (
            <nav className={styles.filterBar} aria-label="Filter profil roasting">
              <button
                type="button"
                className={`${styles.filterChip} ${selectedRoast === 'Semua' ? styles.filterChipActive : ''}`}
                onClick={() => {
                  setSelectedRoast('Semua')
                  setCurrentPage(1)
                }}
              >
                Semua
              </button>
              {roastProfiles.map((prof) => (
                <button
                  key={prof}
                  type="button"
                  className={`${styles.filterChip} ${selectedRoast === prof ? styles.filterChipActive : ''}`}
                  onClick={() => {
                    setSelectedRoast(prof)
                    setCurrentPage(1)
                  }}
                >
                  {prof}
                </button>
              ))}
            </nav>
          )}
        </>
      )}

      {/* Content States */}
      {!entries ? (
        <SkeletonCardGrid count={6} />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={CoffeeBeanIcon}
          title="Etalase Masih Kosong"
          description="Foto bungkus kopimu, hapus background otomatis, dan susun koleksi beans di rak etalase."
          actionLabel="Tambah Beans"
          actionIcon={PlusIcon}
          onAction={() => navigate('/journal/baru')}
        />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={MagnifyingGlassIcon}
          title="Tidak Ditemukan"
          description="Tidak ada beans di etalase yang cocok dengan pencarian atau filter ini."
          secondaryLabel="Reset Filter"
          onSecondaryAction={() => {
            setSearch('')
            setSelectedRoast('Semua')
            setCurrentPage(1)
          }}
        />
      ) : (
        <>
          {/* Rak Etalase Akrilik Dinding 3 Kolom (Pure Gambar Bungkus Kopi) */}
          <div className={styles.showcaseCabinet} aria-label="Rak etalase bungkus kopi">
            {shelfRows.map((row, rowIdx) => (
              <section key={rowIdx} className={styles.shelfUnit}>
                {/* 3 Slot Bungkus Kopi berdiri di belakang bibir rak akrilik */}
                <div className={styles.shelfSlots}>
                  {row.map((item) => (
                    <Link
                      key={item.id}
                      to={`/journal/${item.id}`}
                      className={styles.bagSlot}
                      aria-label={`Lihat detail ${item.namaBeans} dari ${item.roastery}`}
                      title={`${item.namaBeans}${item.roastery ? ` (${item.roastery})` : ''}`}
                    >
                      <div className={styles.bagStage}>
                        {item.fotoDataUrl ? (
                          <img
                            src={item.fotoDataUrl}
                            alt={`Bungkus kopi ${item.namaBeans}`}
                            className={styles.bagImage}
                            loading="lazy"
                          />
                        ) : (
                          <CoffeeBagPlaceholder nama={item.namaBeans} />
                        )}
                      </div>
                    </Link>
                  ))}
                  {row.length < 3 &&
                    Array.from({ length: 3 - row.length }).map((_, emptyIdx) => (
                      <div key={`empty-${emptyIdx}`} className={styles.emptySlot} aria-hidden="true" />
                    ))}
                </div>

                {/* Rel Rak Akrilik Transparan + Baut Standoff Kiri & Kanan */}
                <div className={styles.acrylicRail} aria-hidden="true">
                  <span className={styles.railBolt} />
                  <span className={styles.railBolt} />
                </div>
              </section>
            ))}
          </div>

          {totalPages > 1 && (
            <nav className={styles.paginationBar} aria-label="Navigasi halaman beans">
              <button
                type="button"
                className={styles.pageBtn}
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                aria-label="Halaman sebelumnya"
              >
                <CaretLeftIcon size={16} weight="bold" />
              </button>

              <span className={styles.pageInfo}>
                Halaman <strong>{safePage}</strong> / {totalPages}
              </span>

              <button
                type="button"
                className={styles.pageBtn}
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                aria-label="Halaman berikutnya"
              >
                <CaretRightIcon size={16} weight="bold" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
