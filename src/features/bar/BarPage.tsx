import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import {
  DropIcon,
  BookOpenIcon,
  DotsThreeIcon,
  CoffeeIcon,
  BookmarkSimpleIcon,
  PlusIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import { formatHariTitle, formatJamMenit } from '../../lib/riwayatStorage'
import { BaristaAvatar } from '../../components/BaristaAvatar'
import { EmptyState } from '../../components/EmptyState'
import styles from './BarPage.module.css'

export function BarPage() {
  const recentExtractions = useLiveQuery(() =>
    db.ekstraksi.orderBy('waktu').reverse().limit(4).toArray(),
  )
  const beansList = useLiveQuery(() => db.beans.toArray())

  return (
    <div className={styles.container}>
      {/* 1. Top Bar: Plain brand text on left (no capsule), Custom Barista Avatar on right */}
      <header className={styles.topBar}>
        <span className={styles.brandTitle}>MY POCKET BREW</span>
        <Link to="/other" className={styles.avatarBtn} aria-label="Buka profil dan pengaturan">
          <BaristaAvatar size={42} />
        </Link>
      </header>

      {/* 2 & 3. Greeting Section */}
      <section className={styles.greetingSection}>
        <h1 className={styles.title}>Halo, Barista</h1>
        <p className={styles.subtitle}>Siap buat kopi hari ini?</p>
      </section>

      {/* 4. Bento Grid (Tall card on left, two small cards on right with illustrations) */}
      <section className={styles.bentoGrid} aria-label="Menu pintas utama">
        {/* Card 1: Dial-in Espresso (Tall, Left Column) */}
        <Link to="/dial-in/baru" className={`${styles.bentoCard} ${styles.cardDialIn}`}>
          {/* Subtle sunburst illustration */}
          <svg
            className={styles.sunburstLines}
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeDasharray="2 4" />
            <circle cx="50" cy="50" r="30" stroke="currentColor" strokeDasharray="1 3" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" />
            <line x1="15" y1="15" x2="85" y2="85" stroke="currentColor" />
            <line x1="85" y1="15" x2="15" y2="85" stroke="currentColor" />
          </svg>

          <div className={styles.cardTopRow}>
            <div className={styles.cardIconCircle}>
              <CoffeeIcon size={24} weight="bold" />
            </div>
          </div>

          <div className={styles.cardContent}>
            <h2 className={styles.cardTitle}>Dial-in Espresso</h2>
            <p className={styles.cardSubtitle}>Mulai kalibrasi shot</p>
          </div>
        </Link>

        {/* Card 2: Manual Brew (Top Right) */}
        <Link to="/brew" className={`${styles.bentoCard} ${styles.cardBrew}`}>
          {/* Subtle droplet illustration */}
          <svg
            className={styles.dropletPattern}
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="2" />
            <path d="M50 18 C50 18 64 36 64 48 C64 56 58 62 50 62 C42 62 36 56 36 48 C36 36 50 18 50 18 Z" fill="currentColor" opacity="0.4" />
          </svg>

          <div className={styles.cardTopRow}>
            <div className={styles.cardIconCircle}>
              <DropIcon size={22} weight="fill" />
            </div>
            <span className={styles.cardBadge}>New</span>
          </div>

          <div className={styles.cardContent}>
            <h2 className={styles.cardTitle}>Manual Brew</h2>
            <p className={styles.cardSubtitle}>Resep & tuang air</p>
          </div>
        </Link>

        {/* Card 3: Resep Bar (Bottom Right) */}
        <Link to="/resep" className={`${styles.bentoCard} ${styles.cardOther}`}>
          {/* Subtle geometric grid illustration */}
          <svg
            className={styles.gridPattern}
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
          >
            <rect x="15" y="15" width="70" height="70" rx="16" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="50" cy="50" r="18" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="6" fill="currentColor" opacity="0.6" />
          </svg>

          <div className={styles.cardTopRow}>
            <div className={styles.cardIconCircle}>
              <BookOpenIcon size={22} weight="fill" />
            </div>
            <span className={styles.cardBadge} style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#fff' }}>
              Menu
            </span>
          </div>

          <div className={styles.cardContent}>
            <h2 className={styles.cardTitle}>Resep Bar</h2>
            <p className={styles.cardSubtitle}>Daftar menu & takaran</p>
          </div>
        </Link>
      </section>

      {/* 5. Listview: Riwayat Dial-in */}
      <section className={styles.recentSection} aria-labelledby="heading-riwayat">
        <div className={styles.recentHeader}>
          <h2 id="heading-riwayat" className={styles.recentTitle}>
            Riwayat Dial-in
          </h2>
          <Link to="/dial-in/riwayat" className={styles.seeAllLink}>
            Lihat Semua
          </Link>
        </div>

        <div className={styles.recentList}>
          {recentExtractions && recentExtractions.length > 0 ? (
            recentExtractions.map((ex, index) => {
              const beans = beansList?.find((b) => b.id === ex.beansId)
              const rasio =
                ex.doseGram > 0 ? (ex.yieldGram / ex.doseGram).toFixed(1) : '-'
              const colorClass =
                index % 3 === 0
                  ? styles.iconLavender
                  : index % 3 === 1
                    ? styles.iconButter
                    : styles.iconSlate

              const beansName = beans?.nama || 'Espresso Shot'

              return (
                <Link
                  key={ex.id}
                  to={`/dial-in/riwayat/${ex.id}`}
                  className={styles.capsuleRow}
                  aria-label={`Lihat detail ${beansName}`}
                >
                  <div className={styles.rowLeftGroup}>
                    <div className={`${styles.rowIconCircle} ${colorClass}`}>
                      {ex.acuan ? (
                        <BookmarkSimpleIcon size={18} weight="fill" />
                      ) : (
                        <CoffeeIcon size={18} weight="bold" />
                      )}
                    </div>
                    <div className={styles.rowTextGroup}>
                      <span className={styles.rowTitle}>
                        {formatHariTitle(ex.waktu)} • {formatJamMenit(ex.waktu)}
                        {ex.acuan ? ' ★' : ''}
                      </span>
                      <span className={styles.rowMeta}>
                        <span>{beansName}</span>
                        <span>•</span>
                        <span>{ex.doseGram}g → {ex.yieldGram}g</span>
                        <span>•</span>
                        <span>{ex.durasiDetik}s</span>
                      </span>
                    </div>
                  </div>

                  <div className={styles.rowRightAction}>
                    <span className={`${styles.ratioPill} ${ex.acuan ? styles.acuanPill : ''}`}>
                      1:{rasio}
                    </span>
                    <span className={styles.moreIcon}>
                      <DotsThreeIcon size={18} weight="bold" />
                    </span>
                  </div>
                </Link>
              )
            })
          ) : (
            <EmptyState
              icon={CoffeeIcon}
              title="Belum Ada Dial-in"
              description="Catat shot espresso pertamamu untuk melihat riwayat dan tren kalibrasi di sini."
              actionLabel="Catat"
              actionIcon={PlusIcon}
              actionTo="/dial-in/baru"
            />
          )}
        </div>
      </section>
    </div>
  )
}
