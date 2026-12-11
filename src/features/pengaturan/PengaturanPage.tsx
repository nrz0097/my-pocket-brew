import { useState, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  SunIcon,
  MoonIcon,
  DeviceMobileIcon,
  DownloadSimpleIcon,
  UploadSimpleIcon,
  DatabaseIcon,
  InfoIcon,
  UserIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import { Button, PageHeader } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useTema } from '../../lib/temaContext'
import { bacaBaristaAktifId, simpanBaristaAktifId } from '../../lib/baristaAktif'
import {
  bacaTanggalBackupTerakhir,
  exportDatabaseKeJSON,
  importDatabaseDariJSON,
} from '../../lib/backup'
import { useDialog } from '../../components/dialog'
import styles from './PengaturanPage.module.css'

export function PengaturanPage({ showHeader = true }: { showHeader?: boolean }) {
  const dialog = useDialog()
  const { tema, setTema } = useTema()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [tglBackup, setTglBackup] = useState<string | null>(bacaTanggalBackupTerakhir)
  const [baristaAktifId, setBaristaAktifId] = useState<string | null>(bacaBaristaAktifId)

  const baristas = useLiveQuery(() => db.barista.toArray())

  const handleExport = async () => {
    try {
      await exportDatabaseKeJSON()
      setTglBackup(bacaTanggalBackupTerakhir())
      dialog.toast.success('Cadangan data berhasil diunduh ke perangkat!')
    } catch (err) {
      console.error(err)
      await dialog.alert({
        title: 'Gagal Ekspor Data',
        pesan: 'Terjadi kendala saat mengekspor file cadangan data.',
        varian: 'danger',
      })
    }
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const confirmed = await dialog.confirm({
      title: 'Pulihkan Data Cadangan',
      pesan: 'Data yang ada di perangkat akan diperbarui dengan data cadangan ini. Lanjutkan proses pulihkan?',
      confirmText: 'Pulihkan',
      cancelText: 'Batal',
      varian: 'warning',
    })

    if (!confirmed) {
      e.target.value = ''
      return
    }

    try {
      const total = await importDatabaseDariJSON(file)
      dialog.toast.success(`Berhasil memulihkan ${total} item data!`)
      e.target.value = ''
    } catch (err: unknown) {
      console.error(err)
      const msg =
        err instanceof Error
          ? err.message
          : 'Pastikan file JSON sesuai format cadangan My Pocket Brew.'
      await dialog.alert({
        title: 'Gagal Memulihkan Cadangan',
        pesan: msg,
        varian: 'danger',
      })
      e.target.value = ''
    }
  }

  const handlePilihBarista = (id: string) => {
    simpanBaristaAktifId(id)
    setBaristaAktifId(id)
  }

  return (
    <div className={styles.container}>
      {showHeader && <PageHeader judul="Pengaturan" konteks="tema & cadangan data" />}

      {/* 1. Pengaturan Tema */}
      <section className={styles.card} aria-labelledby="heading-tema">
        <div className={styles.cardHeader}>
          <SunIcon size={20} weight="bold" color="var(--accent)" />
          <div>
            <h2 id="heading-tema" className={styles.cardTitle}>
              Tema Tampilan
            </h2>
            <p className={styles.cardSubtitle}>
              Pilih mode gelap untuk kenyamanan mata di meja bar atau mode terang.
            </p>
          </div>
        </div>

        <div className={styles.themeGrid}>
          <button
            type="button"
            className={`${styles.themeOption} ${tema === 'gelap' ? styles.themeOptionActive : ''}`}
            onClick={() => setTema('gelap')}
          >
            <MoonIcon size={24} weight={tema === 'gelap' ? 'fill' : 'regular'} className={styles.themeIcon} />
            <span>Mode Gelap</span>
          </button>

          <button
            type="button"
            className={`${styles.themeOption} ${tema === 'terang' ? styles.themeOptionActive : ''}`}
            onClick={() => setTema('terang')}
          >
            <SunIcon size={24} weight={tema === 'terang' ? 'fill' : 'regular'} className={styles.themeIcon} />
            <span>Mode Terang</span>
          </button>

          <button
            type="button"
            className={`${styles.themeOption} ${tema === 'sistem' ? styles.themeOptionActive : ''}`}
            onClick={() => setTema('sistem')}
          >
            <DeviceMobileIcon size={24} weight={tema === 'sistem' ? 'fill' : 'regular'} className={styles.themeIcon} />
            <span>Ikuti HP</span>
          </button>
        </div>
      </section>

      {/* 2. Barista Utama */}
      <section className={styles.card} aria-labelledby="heading-barista">
        <div className={styles.cardHeader}>
          <UserIcon size={20} weight="bold" color="var(--accent)" />
          <div>
            <h2 id="heading-barista" className={styles.cardTitle}>
              Barista Aktif di Bar
            </h2>
            <p className={styles.cardSubtitle}>
              Nama barista yang otomatis dipilih saat mencatat shot kalibrasi.
            </p>
          </div>
        </div>

        <BottomSheetSelect
          label="Pilih Barista Aktif"
          placeholder="Pilih barista…"
          value={baristaAktifId || ''}
          options={
            baristas && baristas.length > 0
              ? baristas.map((b) => ({
                  value: b.id,
                  label: b.nama,
                  badge: b.id === baristaAktifId ? 'Aktif' : undefined,
                }))
              : [{ value: '', label: 'Belum ada barista (tambah di tab Data)' }]
          }
          onChange={(val) => handlePilihBarista(val)}
        />
      </section>

      {/* 3. Cadangan & Pemulihan Data */}
      <section className={styles.card} aria-labelledby="heading-backup">
        <div className={styles.cardHeader}>
          <DatabaseIcon size={20} weight="bold" color="var(--accent)" />
          <div>
            <h2 id="heading-backup" className={styles.cardTitle}>
              Cadangan & Pemulihan Data
            </h2>
            <p className={styles.cardSubtitle}>
              Simpan arsip data resep, biji kopi, dan kalibrasi ke file JSON lokal.
            </p>
          </div>
        </div>

        <div className={styles.backupInfoBox}>
          <span className={styles.backupDateLabel}>Status Cadangan Terakhir</span>
          <span className={styles.backupDateValue}>
            {tglBackup ? tglBackup : 'Belum pernah dicadangkan'}
          </span>
        </div>

        <div className={styles.buttonGroup}>
          <Button varian="primary" onClick={handleExport}>
            <DownloadSimpleIcon size={18} weight="bold" />
            Cadangkan Data Sekarang (JSON)
          </Button>

          <Button varian="secondary" onClick={() => fileInputRef.current?.click()}>
            <UploadSimpleIcon size={18} weight="bold" />
            Pulihkan Data dari File Cadangan
          </Button>

          <input
            type="file"
            ref={fileInputRef}
            accept=".json,application/json,text/plain,application/octet-stream,*/*"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>
      </section>

      {/* 4. Tentang Aplikasi */}
      <section className={styles.card} aria-labelledby="heading-info">
        <div className={styles.cardHeader}>
          <InfoIcon size={20} weight="bold" color="var(--accent)" />
          <div>
            <h2 id="heading-info" className={styles.cardTitle}>
              Tentang My Pocket Brew
            </h2>
            <p className={styles.cardSubtitle}>
              Aplikasi pendamping kalibrasi & manual brew barista berbasis offline.
            </p>
          </div>
        </div>

        <div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Versi Aplikasi</span>
            <span className={styles.infoValue}>v1.0.0 (Offline PWA)</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Penyimpanan Lokal</span>
            <span className={styles.infoValue}>IndexedDB (Dexie.js)</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>Status Jaringan</span>
            <span className={styles.infoValue}>100% Offline-Ready</span>
          </div>
        </div>
      </section>
    </div>
  )
}
