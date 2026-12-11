import {
  ArrowLeftIcon,
  CoffeeIcon,
  DropIcon,
  BookOpenIcon,
  FadersIcon,
  SparkleIcon,
  ShieldCheckIcon,
  DatabaseIcon,
  CompassIcon,
} from '@phosphor-icons/react'
import otherStyles from './OtherPage.module.css'
import styles from './AboutSubview.module.css'

interface AboutSubviewProps {
  onBack: () => void
}

export function AboutSubview({ onBack }: AboutSubviewProps) {
  return (
    <div className={otherStyles.container}>
      <header className={otherStyles.subviewHeader}>
        <div className={otherStyles.subviewLeft}>
          <button
            type="button"
            className={otherStyles.backBtn}
            onClick={onBack}
            aria-label="Kembali ke Menu Other"
          >
            <ArrowLeftIcon size={20} weight="bold" />
          </button>
          <div className={otherStyles.headerText}>
            <h1 className={otherStyles.title}>Tentang</h1>
            <p className={otherStyles.subtitle}>Informasi aplikasi & fitur</p>
          </div>
        </div>
      </header>

      <div className={styles.heroCard}>
        <div
          className={styles.logoContainer}
          style={{
            background: 'var(--accent)',
            color: 'var(--on-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CoffeeIcon size={40} weight="fill" />
        </div>
        <h2 className={styles.appName}>My Pocket Brew</h2>
        <p className={styles.appTagline}>
          Catatan Dial-in Espresso, Manual Brew & Koleksi Biji Kopi Offline
        </p>
        <span className={styles.versionBadge}>
          <SparkleIcon size={13} weight="fill" />
          <span>v1.0.0 (Offline Edition)</span>
        </span>
      </div>

      <section className={otherStyles.groupSection} aria-label="Spesifikasi Aplikasi">
        <h2 className={otherStyles.groupLabel}>Spesifikasi</h2>
        <div className={otherStyles.groupCard}>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Nama Aplikasi</span>
            <span className={styles.infoValue}>My Pocket Brew</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Versi Rilis</span>
            <span className={styles.infoValue}>1.0.0</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Mode Penyimpanan</span>
            <span className={`${styles.infoValue} ${styles.infoValueHighlight}`}>
              100% Lokal (Offline)
            </span>
          </div>
        </div>
      </section>

      <section className={otherStyles.groupSection} aria-label="Modul Fitur">
        <h2 className={otherStyles.groupLabel}>Fitur Utama</h2>
        <div className={otherStyles.groupCard}>
          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <CoffeeIcon size={20} weight="bold" />
            </div>
            <div className={styles.featureContent}>
              <h3 className={styles.featureTitle}>Dial-in Espresso</h3>
              <p className={styles.featureDesc}>
                Pencatatan rasio dose/yield, durasi ekstraksi, setting grinder, suhu mesin, serta penetapan shot acuan harian.
              </p>
            </div>
          </div>

          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <DropIcon size={20} weight="fill" />
            </div>
            <div className={styles.featureContent}>
              <h3 className={styles.featureTitle}>Manual Brew & Timer Seduh</h3>
              <p className={styles.featureDesc}>
                Panduan interaktif langkah seduh per detik (bloom, pour, drawdown) lengkap dengan penyesuaian dose otomatis.
              </p>
            </div>
          </div>

          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <BookOpenIcon size={20} weight="bold" />
            </div>
            <div className={styles.featureContent}>
              <h3 className={styles.featureTitle}>Katalog Resep Bar</h3>
              <p className={styles.featureDesc}>
                Simpan resep minuman kopi & non-kopi dengan fitur skala takaran otomatis dan duplikasi resep.
              </p>
            </div>
          </div>

          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <CompassIcon size={20} weight="bold" />
            </div>
            <div className={styles.featureContent}>
              <h3 className={styles.featureTitle}>Beans Journal & Brew Compass</h3>
              <p className={styles.featureDesc}>
                Etalase koleksi bungkus kopi dengan hapus background otomatis dan panduan diagnosa rasa ekstraksi.
              </p>
            </div>
          </div>

          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <FadersIcon size={20} weight="bold" />
            </div>
            <div className={styles.featureContent}>
              <h3 className={styles.featureTitle}>Master Peralatan & Biji</h3>
              <p className={styles.featureDesc}>
                Pengelolaan data barista, mesin espresso, grinder, biji kopi, dan alat seduh dengan dukungan default aktif.
              </p>
            </div>
          </div>

          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <DatabaseIcon size={20} weight="bold" />
            </div>
            <div className={styles.featureContent}>
              <h3 className={styles.featureTitle}>Privasi & Cadangan JSON</h3>
              <p className={styles.featureDesc}>
                Seluruh data tersimpan langsung di perangkat tanpa perlu akun. Ekspor & impor file JSON kapan saja untuk cadangan atau berbagi data.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.copyrightCard}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent)', marginBottom: 6 }}>
          <ShieldCheckIcon size={18} weight="fill" />
          <strong style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            100% Offline & Tanpa Login
          </strong>
        </div>
        <p className={styles.copyrightTitle}>MY POCKET BREW</p>
        <p className={styles.copyrightText}>
          Dibuat untuk para pecinta kopi, home brewer, dan barista agar setiap seduhan tercatat rapi dan konsisten langsung di genggaman.
        </p>
      </div>
    </div>
  )
}
