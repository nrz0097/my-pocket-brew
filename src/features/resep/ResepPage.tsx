import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  XIcon,
  BookOpenIcon,
  CaretRightIcon,
  SnowflakeIcon,
  FireIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { ResepMenu } from '../../db/types'
import { Button } from '../../components/ui'
import { SkeletonCardGrid } from '../../components/Skeleton'
import { EmptyState } from '../../components/EmptyState'
import styles from './ResepPage.module.css'

export function ResepPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [selectedKategori, setSelectedKategori] = useState<string>(() => {
    return sessionStorage.getItem('gb-resep-active-category') || 'Semua'
  })

  const handleSelectKategori = (kat: string) => {
    setSelectedKategori(kat)
    sessionStorage.setItem('gb-resep-active-category', kat)
  }

  // Live Query dari Dexie dengan deduplikasi aman
  const rawRecipes = useLiveQuery(() => db.resepMenu.toArray())
  const recipes = useMemo(() => {
    if (!rawRecipes) return undefined
    const seen = new Set<string>()
    const unique: ResepMenu[] = []
    for (const r of rawRecipes) {
      const key = r.nama.trim().toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(r)
      }
    }
    return unique
  }, [rawRecipes])

  // Daftar kategori unik dari database
  const kategoriList = useMemo(() => {
    if (!recipes) return []
    const setKat = new Set<string>()
    recipes.forEach((r) => {
      if (r.kategori) setKat.add(r.kategori.trim())
    })
    return Array.from(setKat).sort()
  }, [recipes])

  // Hitung jumlah per kategori
  const kategoriCounts = useMemo(() => {
    const map = new Map<string, number>()
    if (!recipes) return map
    recipes.forEach((r) => {
      const k = r.kategori.trim()
      map.set(k, (map.get(k) || 0) + 1)
    })
    return map
  }, [recipes])

  // Filter resep berdasarkan pencarian & kategori, diurutkan sesuai abjad (A-Z)
  const filteredRecipes = useMemo(() => {
    if (!recipes) return []
    const q = search.trim().toLowerCase()

    return recipes
      .filter((r) => {
        if (!r) return false
        const kat = (r.kategori || '').trim().toLowerCase()
        // 1. Kategori
        if (selectedKategori !== 'Semua' && kat !== selectedKategori.toLowerCase()) {
          return false
        }
        // 2. Pencarian teks
        if (q) {
          const matchNama = (r.nama || '').toLowerCase().includes(q)
          const matchKat = kat.includes(q)
          const matchBahan = r.bahan?.some((b) => (b?.nama || '').toLowerCase().includes(q))
          if (!matchNama && !matchKat && !matchBahan) return false
        }
        return true
      })
      .sort((a, b) => {
        const urutanA = a.urutan !== undefined && a.urutan !== null ? a.urutan : 999999
        const urutanB = b.urutan !== undefined && b.urutan !== null ? b.urutan : 999999
        if (urutanA !== urutanB) {
          return urutanA - urutanB
        }
        return (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' })
      })
  }, [recipes, search, selectedKategori])

  const renderSuhuBadge = (suhu: ResepMenu['suhuSaji']) => {
    if (suhu === 'dingin') {
      return (
        <span className={styles.suhuBadge} title="Suhu Dingin / Ice">
          <SnowflakeIcon size={12} weight="bold" color="var(--info, #38bdf8)" />
          <span>Ice</span>
        </span>
      )
    }
    if (suhu === 'panas') {
      return (
        <span className={styles.suhuBadge} title="Suhu Panas / Hot">
          <FireIcon size={12} weight="fill" color="var(--warning, #f59e0b)" />
          <span>Hot</span>
        </span>
      )
    }
    return (
      <span className={styles.suhuBadge} title="Bisa Panas / Dingin">
        <span>Hot/Ice</span>
      </span>
    )
  }

  return (
    <div className={styles.container}>
      {/* Header Utama */}
      <header className={styles.headerRow}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Resep Bar</h1>
          <p className={styles.subtitle}>
            {recipes ? `${recipes.length} menu minuman & takaran` : 'Memuat resep…'}
          </p>
        </div>
        {recipes && recipes.length > 0 && (
          <div className={styles.headerAction}>
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => navigate('/resep/baru')}
              title="Tambah Resep Menu Baru"
            >
              <PlusIcon size={16} weight="bold" />
              <span>Tambah</span>
            </Button>
          </div>
        )}
      </header>

      {/* Kolom Pencarian (hanya tampil jika sudah ada data resep) */}
      {recipes && recipes.length > 0 && (
        <div className={styles.searchWrapper}>
          <MagnifyingGlassIcon size={18} weight="bold" className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Cari nama menu atau bahan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className={styles.clearSearchBtn}
              onClick={() => setSearch('')}
              aria-label="Hapus pencarian"
            >
              <XIcon size={16} weight="bold" />
            </button>
          )}
        </div>
      )}

      {/* Filter Kategori Chips */}
      {kategoriList.length > 0 && (
        <nav className={styles.filterBar} aria-label="Filter kategori menu">
          <button
            type="button"
            className={`${styles.filterChip} ${selectedKategori === 'Semua' ? styles.filterChipActive : ''}`}
            onClick={() => handleSelectKategori('Semua')}
          >
            <span>Semua</span>
            <span className={styles.filterChipBadge}>{recipes?.length ?? 0}</span>
          </button>
          {kategoriList.map((kat) => {
            const count = kategoriCounts.get(kat) || 0
            const isSelected = selectedKategori.toLowerCase() === kat.toLowerCase()
            return (
              <button
                key={kat}
                type="button"
                className={`${styles.filterChip} ${isSelected ? styles.filterChipActive : ''}`}
                onClick={() => handleSelectKategori(kat)}
              >
                <span>{kat}</span>
                <span className={styles.filterChipBadge}>{count}</span>
              </button>
            )
          })}
        </nav>
      )}

      {/* Kondisi 1: Skeleton Loading Shimmer */}
      {!recipes ? (
        <SkeletonCardGrid count={4} />
      ) : recipes.length === 0 ? (
        /* Kondisi 2: Database Kosong */
        <EmptyState
          icon={BookOpenIcon}
          title="Belum Ada Resep"
          description="Tambahkan resep menu minuman bar kedai."
          actionLabel="Tambah"
          actionIcon={PlusIcon}
          onAction={() => navigate('/resep/baru')}
        />
      ) : filteredRecipes.length === 0 ? (
        /* Kondisi 3: Filter / Pencarian tidak ditemukan */
        <EmptyState
          icon={MagnifyingGlassIcon}
          title="Tidak Ditemukan"
          description={`Tidak ada menu yang sesuai dengan filter "${selectedKategori}"${search ? ` atau kata kunci "${search}"` : ''}.`}
          secondaryLabel="Reset"
          onSecondaryAction={() => {
            setSearch('')
            handleSelectKategori('Semua')
          }}
        />
      ) : (
        /* Kondisi 4: Grid View Dua Kolom */
        <div className={styles.gridTwoCol}>
          {filteredRecipes.map((r) => {
            const previewBahan = r.bahan?.slice(0, 2).map((b) => b.nama).join(' • ')
            return (
              <Link
                key={r.id}
                to={`/resep/${r.id}`}
                className={styles.recipeCard}
                aria-label={`Buka resep ${r.nama}`}
              >
                <div className={styles.cardTop}>
                  <span className={styles.categoryTag}>{r.kategori}</span>
                  {renderSuhuBadge(r.suhuSaji)}
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.recipeName}>{r.nama}</h3>
                  {r.gelasUkuran && (
                    <span className={styles.recipeCup}>{r.gelasUkuran}</span>
                  )}
                  {previewBahan && (
                    <span
                      style={{
                        fontSize: '10px',
                        color: 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {previewBahan}
                    </span>
                  )}
                </div>

                <div className={styles.cardFooter}>
                  <span className={styles.bahanCount}>
                    {r.bahan?.length || 0} Bahan
                  </span>
                  <CaretRightIcon size={14} weight="bold" className={styles.chevronIcon} />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

