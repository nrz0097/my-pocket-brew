import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftIcon,
  BookmarkSimpleIcon,
  PencilSimpleIcon,
  TrashIcon,
  CopyIcon,
  CheckCircleIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import { Button } from '../../components/ui'
import { Skeleton } from '../../components/Skeleton'
import { useDialog } from '../../components/dialog'
import { klasifikasiEkstraksi } from '../../lib/kategoriEkstraksi'
import { bacaPanduanEkstraksi, type PanduanEkstraksiData } from '../../lib/panduanEkstraksi'
import { EditPanduanModal } from './EditPanduanModal'
import styles from './DetailKalibrasiPage.module.css'

function hitungUmurBeans(tanggalRoast?: string, tanggalBeli?: string): { label: string; text: string } {
  if (tanggalRoast) {
    const roastParts = tanggalRoast.split('-').map(Number)
    if (roastParts.length === 3) {
      const roastDate = new Date(roastParts[0], roastParts[1] - 1, roastParts[2])
      const today = new Date()
      const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const diffDays = Math.floor((todayZero.getTime() - roastDate.getTime()) / (1000 * 60 * 60 * 24))
      return {
        label: 'Umur Roast',
        text: diffDays < 0 ? 'Roast baru' : `${diffDays} hari`,
      }
    }
  }
  if (tanggalBeli) {
    const beliParts = tanggalBeli.split('-').map(Number)
    if (beliParts.length === 3) {
      const beliDate = new Date(beliParts[0], beliParts[1] - 1, beliParts[2])
      const today = new Date()
      const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const diffDays = Math.floor((todayZero.getTime() - beliDate.getTime()) / (1000 * 60 * 60 * 24))
      return {
        label: 'Umur Beli',
        text: diffDays < 0 ? 'Beli baru' : `${diffDays} hari`,
      }
    }
  }
  return { label: 'Umur Biji', text: '-' }
}

function formatTanggalDetail(timestamp: number): string {
  const d = new Date(timestamp)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const day = String(d.getDate()).padStart(2, '0')
  const month = months[d.getMonth()]
  const year = d.getFullYear()

  let hours = d.getHours()
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const ampm = hours >= 12 ? 'pm' : 'am'
  hours = hours % 12
  hours = hours ? hours : 12
  const hoursStr = String(hours).padStart(2, '0')

  return `${day} ${month} ${year} | ${hoursStr}.${minutes} ${ampm}`
}

export function DetailKalibrasiPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const [modalEditPanduanOpen, setModalEditPanduanOpen] = useState(false)
  const [panduan, setPanduan] = useState<PanduanEkstraksiData>(bacaPanduanEkstraksi)

  useEffect(() => {
    const handleUpdate = () => {
      setPanduan(bacaPanduanEkstraksi())
    }
    window.addEventListener('mypocketbrew_panduan_update', handleUpdate)
    return () => window.removeEventListener('mypocketbrew_panduan_update', handleUpdate)
  }, [])

  const shot = useLiveQuery(
    async () => (id ? ((await db.ekstraksi.get(id)) ?? null) : null),
    [id],
  )
  const beansList = useLiveQuery(() => db.beans.toArray())
  const mesins = useLiveQuery(() => db.mesin.toArray())
  const grinders = useLiveQuery(() => db.grinder.toArray())
  const baristas = useLiveQuery(() => db.barista.toArray())

  if (shot === undefined) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'calc(var(--space-4) + env(safe-area-inset-top, 0px)) var(--space-2) var(--space-2)' }}>
          <Skeleton width="60%" height="28px" />
          <Skeleton width="100%" height="110px" radius="var(--radius-card)" />
          <Skeleton width="100%" height="140px" radius="var(--radius-card)" />
        </div>
      </div>
    )
  }

  if (shot === null) {
    return (
      <div className={styles.container} style={{ paddingTop: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }}>
        <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
            Catatan kalibrasi tidak ditemukan atau sudah dihapus.
          </p>
          <Link to="/dial-in/riwayat">
            <Button varian="secondary">Kembali ke Riwayat</Button>
          </Link>
        </div>
      </div>
    )
  }

  const beans = beansList?.find((b) => b.id === shot.beansId)
  const mesin = mesins?.find((m) => m.id === shot.mesinId)
  const grinder = grinders?.find((g) => g.id === shot.grinderId)
  const barista = baristas?.find((bar) => bar.id === shot.baristaId)

  const rNum = shot.doseGram > 0 ? shot.yieldGram / shot.doseGram : 0
  const ratioStr = rNum > 0 ? rNum.toFixed(1) : '-'
  const flowRate = shot.durasiDetik > 0 ? (shot.yieldGram / shot.durasiDetik).toFixed(2) : '-'
  const infoKategori = klasifikasiEkstraksi(rNum)

  // Diagnostik status waktu shot
  let statusEkstraksi = {
    label: 'Aliran Seimbang',
    kelas: styles.guideStatusOptimal,
  }
  if (shot.durasiDetik > 0 && shot.durasiDetik < 22) {
    statusEkstraksi = {
      label: 'Cenderung Under (<22s)',
      kelas: styles.guideStatusUnder,
    }
  } else if (shot.durasiDetik > 34) {
    statusEkstraksi = {
      label: 'Cenderung Over (>34s)',
      kelas: styles.guideStatusOver,
    }
  }

  const tanggalFormatted = formatTanggalDetail(shot.waktu)

  const handleToggleAcuan = async () => {
    const baru = !shot.acuan
    await db.ekstraksi.update(shot.id, { acuan: baru })
    dialog.toast.info(baru ? 'Ditandai sebagai shot acuan' : 'Status shot acuan dicabut')
  }

  const handleDeleteShot = async () => {
    const confirmed = await dialog.confirm({
      title: 'Hapus Catatan Kalibrasi',
      pesan: 'Hapus data kalibrasi shot ini secara permanen?',
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.ekstraksi.delete(shot.id)
      dialog.toast.success('Catatan kalibrasi berhasil dihapus')
      navigate('/dial-in/riwayat')
    }
  }

  const handleUlangiShot = () => {
    sessionStorage.setItem('gb-draft-shot', JSON.stringify(shot))
    dialog.toast.info('Parameter dimuat ke formulir Dial-in')
    navigate('/dial-in/baru')
  }

  return (
    <div className={styles.container}>
      {/* Top Bar Navigation */}
      <header className={styles.topBar}>
        <div className={styles.headerLeft}>
          <Link to="/dial-in" className={styles.backBtn} aria-label="Kembali ke Daftar Kalibrasi">
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <div className={styles.headerText}>
            <h1 className={styles.title}>Detail Kalibrasi</h1>
            <p className={styles.subtitle}>{tanggalFormatted}</p>
          </div>
        </div>
      </header>

      {/* 1. Extraction Classification Banner (Ristretto / Espresso / Lungo) */}
      <div
        className={styles.categoryCard}
        style={{
          borderColor: infoKategori.warna,
        }}
      >
        <div className={styles.categoryCardHeader}>
          <span
            className={styles.categoryTag}
            style={{
              backgroundColor: infoKategori.bgWarna,
              color: infoKategori.warna,
            }}
          >
            <CheckCircleIcon size={16} weight="fill" />
            {infoKategori.kategori} (1:{ratioStr})
          </span>

          {shot.acuan && (
            <span className={styles.acuanBadge}>
              <BookmarkSimpleIcon size={12} weight="fill" />
              Shot Acuan
            </span>
          )}
        </div>

        <div>
          <div className={styles.categoryTitle}>{infoKategori.label}</div>
          <p className={styles.categoryDesc}>{infoKategori.deskripsi}</p>
          <div className={styles.traitsRow}>
            {infoKategori.karakter.map((k, i) => (
              <span key={i} className={styles.traitPill}>
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Highlighted 4 Key Metrics: Grind Size, Dose, Yield, Waktu */}
      <div className={styles.highlightGrid}>
        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Grind Size</span>
          <div className={styles.highlightValue}>
            {shot.grindSetting || 'Fine'}
          </div>
          <span className={styles.highlightSub} style={{ textTransform: 'capitalize' }}>
            {shot.grindSize || 'Espresso'}
          </span>
        </div>

        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Dose</span>
          <div className={styles.highlightValue}>
            {shot.doseGram}<span className={styles.highlightUnit}>g</span>
          </div>
          <span className={styles.highlightSub}>Kopi bubuk masuk</span>
        </div>

        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Yield</span>
          <div className={styles.highlightValue}>
            {shot.yieldGram}<span className={styles.highlightUnit}>g</span>
          </div>
          <span className={styles.highlightSub}>Rasio 1 : {ratioStr}</span>
        </div>

        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Waktu</span>
          <div className={styles.highlightValue}>
            {shot.durasiDetik}<span className={styles.highlightUnit}>s</span>
          </div>
          <span className={styles.highlightSub}>Flow {flowRate} g/dtk</span>
        </div>
      </div>

      {/* 3. Coffee Beans Information */}
      <div className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>Biji Kopi (Beans)</h2>
        <div className={styles.paramsGrid}>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Nama Beans</span>
            <span className={styles.paramValue}>{beans?.nama || 'Tidak diketahui'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Roastery</span>
            <span className={styles.paramValue}>{beans?.roastery || '-'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Roast Profile</span>
            <span className={styles.paramValue}>
              {beans?.roastLevel || 'Roast'} {beans?.proses ? `• ${beans.proses}` : ''}
            </span>
          </div>
          {(() => {
            const umur = hitungUmurBeans(beans?.tanggalRoast, beans?.tanggalBeli)
            return (
              <div className={styles.paramBox}>
                <span className={styles.paramLabel}>{umur.label}</span>
                <span className={styles.paramValue}>{umur.text}</span>
              </div>
            )
          })()}
        </div>
      </div>

      {/* 4. Equipment & Setup */}
      <div className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>Peralatan & Setup</h2>
        <div className={styles.paramsGrid}>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Mesin Espresso</span>
            <span className={styles.paramValue}>{mesin?.nama || '-'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Grinder</span>
            <span className={styles.paramValue}>{grinder?.nama || 'Tanpa grinder'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Suhu Air</span>
            <span className={styles.paramValue}>{shot.suhu ? `${shot.suhu}°C` : '-'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Tipe Shot</span>
            <span className={styles.paramValue} style={{ textTransform: 'capitalize' }}>
              {shot.shot} Shot
            </span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Barista</span>
            <span className={styles.paramValue}>{barista?.nama || '-'}</span>
          </div>
        </div>
      </div>

      {/* 5. Sensory & Notes */}
      {(shot.rasa || shot.catatan) && (
        <div className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>Sensory & Catatan</h2>
          {shot.rasa && (
            <div className={styles.paramBox}>
              <span className={styles.paramLabel}>Tasting Notes:</span>
              <p className={styles.tastingBox}>"{shot.rasa}"</p>
            </div>
          )}
          {shot.catatan && (
            <div className={styles.paramBox} style={{ marginTop: 'var(--space-2)' }}>
              <span className={styles.paramLabel}>Catatan Teknis:</span>
              <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text)', lineHeight: 1.5 }}>
                {shot.catatan}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 6. Panduan Under-Extract & Over-Extract */}
      <section className={styles.guideSection} aria-label="Panduan Ekstraksi Espresso">
        <div className={styles.guideHeader}>
          <div className={styles.guideHeaderLeft}>
            <h2 className={styles.guideTitle}>Panduan Ekstraksi</h2>
            <button
              type="button"
              className={styles.editGuideBtn}
              onClick={() => setModalEditPanduanOpen(true)}
              title="Sesuaikan panduan rasa & solusi ekstraksi"
              aria-label="Edit panduan ekstraksi"
            >
              <PencilSimpleIcon size={13} weight="bold" />
              <span>Edit</span>
            </button>
          </div>
          <span className={`${styles.guideBadgeStatus} ${statusEkstraksi.kelas}`}>
            {statusEkstraksi.label}
          </span>
        </div>

        <div className={styles.guideGrid}>
          {/* Card Under-Extract */}
          <div className={`${styles.guideBox} ${styles.guideBoxUnder}`}>
            <div className={styles.guideBoxHeader}>
              <span className={styles.guideLabelUnder}>{panduan.under.judul}</span>
            </div>
            <div className={styles.guideTasteRow}>
              <span className={styles.guideTasteLabel}>Karakter Rasa:</span>
              <p className={styles.guideTasteValue}>{panduan.under.rasa}</p>
            </div>
            <div className={styles.guideTasteRow}>
              <span className={styles.guideTasteLabel}>Solusi Penanganan:</span>
              <ul className={styles.guideList}>
                {panduan.under.solusi.map((item, idx) => (
                  <li key={idx} className={styles.guideItem}>
                    <span className={styles.guideBullet}>•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Card Over-Extract */}
          <div className={`${styles.guideBox} ${styles.guideBoxOver}`}>
            <div className={styles.guideBoxHeader}>
              <span className={styles.guideLabelOver}>{panduan.over.judul}</span>
            </div>
            <div className={styles.guideTasteRow}>
              <span className={styles.guideTasteLabel}>Karakter Rasa:</span>
              <p className={styles.guideTasteValue}>{panduan.over.rasa}</p>
            </div>
            <div className={styles.guideTasteRow}>
              <span className={styles.guideTasteLabel}>Solusi Penanganan:</span>
              <ul className={styles.guideList}>
                {panduan.over.solusi.map((item, idx) => (
                  <li key={idx} className={styles.guideItem}>
                    <span className={styles.guideBullet}>•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Edit Panduan */}
      <EditPanduanModal
        isOpen={modalEditPanduanOpen}
        onClose={() => setModalEditPanduanOpen(false)}
        onSaved={(updated) => setPanduan(updated)}
      />

      {/* 6. Bottom Actions */}
      <div className={styles.bottomActions}>
        <Button varian="primary" onClick={handleUlangiShot} style={{ minHeight: 46 }}>
          <CopyIcon size={18} weight="bold" />
          <span>Ulangi</span>
        </Button>

        <div className={styles.actionButtonRow}>
          <Button
            type="button"
            varian={shot.acuan ? 'primary' : 'secondary'}
            onClick={handleToggleAcuan}
            style={{ minHeight: 42 }}
            aria-label="Tandai shot acuan"
          >
            <BookmarkSimpleIcon size={16} weight={shot.acuan ? 'fill' : 'regular'} />
            <span>Acuan</span>
          </Button>

          <Button
            type="button"
            varian="secondary"
            onClick={() => navigate(`/dial-in/edit/${shot.id}`)}
            style={{ minHeight: 42 }}
            aria-label="Edit parameter shot"
          >
            <PencilSimpleIcon size={16} />
            <span>Edit</span>
          </Button>

          <Button
            type="button"
            varian="danger"
            onClick={handleDeleteShot}
            style={{ minHeight: 42 }}
            aria-label="Hapus riwayat shot"
          >
            <TrashIcon size={16} />
            <span>Hapus</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
