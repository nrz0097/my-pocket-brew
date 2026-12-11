import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftIcon,
  PlayIcon,
  PencilSimpleIcon,
  TrashIcon,
  CopyIcon,
  DropIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { TeknikBrew } from '../../db/types'
import { Button } from '../../components/ui'
import { Skeleton } from '../../components/Skeleton'
import { useDialog } from '../../components/dialog'
import { ModeSeduh } from './ModeSeduh'
import { ModalDoseSeduh } from './ModalDoseSeduh'
import { formatWaktu, formatInterval, formatDetikRingkas } from '../../lib/waktuBrew'
import styles from './DetailPourPage.module.css'

export function DetailPourPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const [modalDoseOpen, setModalDoseOpen] = useState(false)
  const [scaledResep, setScaledResep] = useState<TeknikBrew | null>(null)
  const [modeSeduhOpen, setModeSeduhOpen] = useState(false)

  const resep = useLiveQuery(
    async () => (id ? ((await db.teknikBrew.get(id)) ?? null) : null),
    [id],
  )
  const metodeList = useLiveQuery(() => db.metodeBrew.toArray())
  const grinderList = useLiveQuery(() => db.grinder.filter((g) => !g.arsip).toArray())

  if (resep === undefined) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'calc(var(--space-4) + env(safe-area-inset-top, 0px)) var(--space-2) var(--space-2)' }}>
          <Skeleton width="60%" height="28px" />
          <Skeleton width="100%" height="90px" radius="var(--radius-card)" />
          <Skeleton width="100%" height="150px" radius="var(--radius-card)" />
        </div>
      </div>
    )
  }

  if (resep === null) {
    return (
      <div className={styles.container} style={{ paddingTop: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }}>
        <div className={styles.notFound}>
          <p>Catatan metode pouring tidak ditemukan atau telah dihapus.</p>
          <Link to="/pour">
            <Button varian="secondary">Kembali</Button>
          </Link>
        </div>
      </div>
    )
  }

  const metode = metodeList?.find((m) => m.id === resep.metodeId)
  const grinder = grinderList?.find((g) => g.id === resep.grinderId)

  const maxAir = resep.langkah.reduce((max, l) => Math.max(max, l.targetAirGram || 0), 0)
  const rasio = resep.doseGram > 0 && maxAir > 0 ? (maxAir / resep.doseGram).toFixed(1) : '-'
  const totalDurasi = resep.langkah.reduce((max, l, idx, arr) => {
    const next = arr[idx + 1]
    const end =
      l.selesaiDetik !== undefined
        ? l.selesaiDetik
        : next
          ? next.mulaiDetik
          : l.mulaiDetik + (l.durasiDetik || 45)
    return Math.max(max, end)
  }, 0)

  const handleDelete = async () => {
    const confirmed = await dialog.confirm({
      title: 'Hapus Catatan Pouring',
      pesan: `Hapus resep "${resep.nama}" secara permanen?`,
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.teknikBrew.delete(resep.id)
      dialog.toast.success('Catatan pouring berhasil dihapus')
      navigate('/pour')
    }
  }

  const handleDuplicate = async () => {
    const confirmed = await dialog.confirm({
      title: 'Duplikat Resep Pouring',
      pesan: `Buat salinan baru dari resep pouring "${resep.nama}"?`,
      confirmText: 'Duplikat',
      cancelText: 'Batal',
    })

    if (!confirmed) return

    try {
      const newId = crypto.randomUUID()
      const duplicatedRecipe: TeknikBrew = {
        ...resep,
        id: newId,
        nama: `${resep.nama} (Salinan)`,
        langkah: resep.langkah.map((l) => ({ ...l })),
        dibuatPada: Date.now(),
        updatedAt: Date.now(),
      }

      await db.teknikBrew.add(duplicatedRecipe)
      dialog.toast.success(`Resep "${duplicatedRecipe.nama}" berhasil dibuat`)
      navigate(`/pour/${newId}`)
    } catch (err) {
      console.error('Gagal menduplikasi resep pouring:', err)
      dialog.toast.error('Gagal menduplikasi resep')
    }
  }

  return (
    <div className={styles.container}>
      {/* Top Bar with Back Button */}
      <header className={styles.topBar}>
        <Link to="/pour" className={styles.backBtn} aria-label="Kembali ke Pour">
          <ArrowLeftIcon size={20} weight="bold" />
        </Link>
        <div className={styles.headerText}>
          <h1 className={styles.title}>{resep.nama}</h1>
          <p className={styles.subtitle}>
            <span>{metode?.nama || 'Manual Brew'}</span>
            <span>•</span>
            <span>Rasio 1:{rasio}</span>
          </p>
        </div>
        <div className={styles.headerBadges}>
          <span className={styles.ratioPill}>1:{rasio}</span>
        </div>
      </header>

      {/* 1. Highlight 4 Key Metrics: Dose, Total Air, Suhu, Waktu */}
      <div className={styles.highlightGrid}>
        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Dose Kopi</span>
          <div className={styles.highlightValue}>
            {resep.doseGram}<span className={styles.highlightUnit}>g</span>
          </div>
          <span className={styles.highlightSub}>Kopi bubuk masuk</span>
        </div>

        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Total Air</span>
          <div className={styles.highlightValue}>
            {maxAir}<span className={styles.highlightUnit}>g</span>
          </div>
          <span className={styles.highlightSub}>Rasio 1 : {rasio}</span>
        </div>

        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Suhu Air</span>
          <div className={styles.highlightValue}>
            {resep.suhu}<span className={styles.highlightUnit}>°C</span>
          </div>
          <span className={styles.highlightSub}>Target suhu seduh</span>
        </div>

        <div className={styles.highlightCard}>
          <span className={styles.highlightLabel}>Target Waktu</span>
          <div className={styles.highlightValue}>
            {formatWaktu(totalDurasi)}
          </div>
          <span className={styles.highlightSub}>{resep.langkah.length} tahapan tuang</span>
        </div>
      </div>

      {/* 2. Equipment & Grind Settings */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Alat & Penggiling</h2>
        </div>
        <div className={styles.paramsGrid}>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Metode Seduh</span>
            <span className={styles.paramValue}>{metode?.nama || '-'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Grinder</span>
            <span className={styles.paramValue}>{grinder?.nama || '-'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Setting Dial</span>
            <span className={styles.paramValue}>{resep.grindSetting || '-'}</span>
          </div>
          <div className={styles.paramBox}>
            <span className={styles.paramLabel}>Kategori Grind</span>
            <span className={styles.paramValue} style={{ textTransform: 'capitalize' }}>
              {resep.grindSize}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Pouring Process Steps (Clear, structured & visual) */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <DropIcon size={16} weight="fill" style={{ color: 'var(--accent)' }} />
            Proses & Tahapan Pouring
          </h2>
          <span className={styles.sectionBadge}>{resep.langkah.length} tahap</span>
        </div>

        <div className={styles.stepsList}>
          {resep.langkah.map((l, idx) => {
            const mulai = l.mulaiDetik
            const next = resep.langkah[idx + 1]
            const selesai =
              l.selesaiDetik !== undefined
                ? l.selesaiDetik
                : next
                  ? next.mulaiDetik
                  : mulai + (l.durasiDetik || 45)
            const durasi =
              l.durasiDetik !== undefined ? l.durasiDetik : Math.max(0, selesai - mulai)
            const prevTarget = idx > 0 ? (resep.langkah[idx - 1].targetAirGram || 0) : 0
            const delta = l.targetAirGram !== undefined ? l.targetAirGram - prevTarget : 0

            const tagClass =
              l.aksi === 'bloom'
                ? styles.tagBloom
                : l.aksi === 'drawdown'
                ? styles.tagDrawdown
                : l.aksi === 'pour'
                ? styles.tagPour
                : l.aksi === 'tunggu'
                ? styles.tagTunggu
                : styles.tagDefault

            return (
              <div key={idx} className={styles.stepItem}>
                <div className={styles.stepIndexBadge}>{idx + 1}</div>
                <div className={styles.stepBody}>
                  <div className={styles.stepTopRow}>
                    <div className={styles.stepTags}>
                      <span className={styles.stepTimeTag}>{formatInterval(mulai, selesai)}</span>
                      <span className={`${styles.stepActionTag} ${tagClass}`}>{l.aksi}</span>
                    </div>
                    {l.targetAirGram !== undefined && (
                      <span className={styles.stepGramTarget}>
                        {l.targetAirGram}g
                        {delta > 0 && idx > 0 && (
                          <span className={styles.stepDeltaGram}>(+{delta}g)</span>
                        )}
                      </span>
                    )}
                  </div>
                  <div className={styles.stepBottomRow}>
                    <span className={styles.stepInstruction}>
                      {l.catatan || 'Tuang stabil melingkar'}
                    </span>
                    <span className={styles.stepDurationTag}>
                      {formatDetikRingkas(durasi)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Sensory & Notes */}
      {(resep.tastingNotes || resep.catatan) && (
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Sensory & Catatan</h2>
          </div>
          {resep.tastingNotes && (
            <div className={styles.paramBox}>
              <span className={styles.paramLabel}>Target Rasa:</span>
              <p className={styles.tastingBox}>"{resep.tastingNotes}"</p>
            </div>
          )}
          {resep.catatan && (
            <div className={styles.paramBox} style={{ marginTop: 'var(--space-2)' }}>
              <span className={styles.paramLabel}>Catatan Teknis:</span>
              <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text)', lineHeight: 1.5 }}>
                {resep.catatan}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 5. Bottom Actions (Strictly 1 word buttons) */}
      <div className={styles.bottomActions}>
        <Button
          varian="primary"
          onClick={() => setModalDoseOpen(true)}
          style={{ minHeight: 46 }}
          title="Tentukan dose & mulai panduan seduh"
        >
          <PlayIcon size={18} weight="fill" />
          <span>Seduh</span>
        </Button>

        <div className={styles.actionButtonRow}>
          <Button
            type="button"
            varian="secondary"
            onClick={handleDuplicate}
            style={{ minHeight: 42 }}
            title="Duplikat catatan pouring"
          >
            <CopyIcon size={16} />
            <span>Duplikat</span>
          </Button>

          <Button
            type="button"
            varian="secondary"
            onClick={() => navigate(`/brew/edit/${resep.id}`)}
            style={{ minHeight: 42 }}
            title="Edit catatan pouring"
          >
            <PencilSimpleIcon size={16} />
            <span>Edit</span>
          </Button>

          <Button
            type="button"
            varian="danger"
            onClick={handleDelete}
            style={{ minHeight: 42 }}
            title="Hapus catatan pouring"
          >
            <TrashIcon size={16} />
            <span>Hapus</span>
          </Button>
        </div>
      </div>

      {/* Modal Tentukan Dose Sebelum Seduh */}
      {modalDoseOpen && (
        <ModalDoseSeduh
          isOpen={modalDoseOpen}
          onClose={() => setModalDoseOpen(false)}
          resep={resep}
          onMulaiSeduh={(resepTerskalasi) => {
            setScaledResep(resepTerskalasi)
            setModalDoseOpen(false)
            setModeSeduhOpen(true)
          }}
        />
      )}

      {/* Interactive Brewing Mode */}
      {modeSeduhOpen && (
        <ModeSeduh
          resep={scaledResep || resep}
          onClose={() => {
            setModeSeduhOpen(false)
            setScaledResep(null)
          }}
        />
      )}
    </div>
  )
}
