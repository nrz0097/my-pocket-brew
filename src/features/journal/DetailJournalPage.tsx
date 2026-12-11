import { Link, useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftIcon,
  PencilSimpleIcon,
  TrashIcon,
  CoffeeBeanIcon,
  SparkleIcon,
  LightbulbIcon,
  CalendarBlankIcon,
  StorefrontIcon,
  FlameIcon,
  ScalesIcon,
  CurrencyCircleDollarIcon,
  DropIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import { Button } from '../../components/ui'
import { Skeleton } from '../../components/Skeleton'
import { useDialog } from '../../components/dialog'
import { triggerHaptic } from '../../lib/haptic'
import styles from './DetailJournalPage.module.css'

function formatTanggalId(iso: string): string {
  if (!iso) return '-'
  const parts = iso.split('-').map(Number)
  if (parts.length !== 3) return iso
  const date = new Date(parts[0], parts[1] - 1, parts[2])
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatRupiah(nominal?: number): string {
  if (nominal === undefined || nominal === null || !Number.isFinite(nominal) || nominal <= 0) {
    return '-'
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal)
}

export function DetailJournalPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const entry = useLiveQuery(
    async () => (id ? ((await db.coffeeJournal.get(id)) ?? null) : null),
    [id],
  )

  if (entry === undefined) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', paddingTop: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }}>
          <Skeleton width="45%" height="24px" />
          <Skeleton width="100%" height="220px" radius="var(--radius-card)" />
          <Skeleton width="100%" height="160px" radius="var(--radius-card)" />
        </div>
      </div>
    )
  }

  if (entry === null) {
    return (
      <div className={styles.container} style={{ paddingTop: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }}>
        <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
            Koleksi beans tidak ditemukan atau telah dihapus.
          </p>
          <Link to="/journal">
            <Button varian="secondary">Kembali ke Etalase</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleDelete = async () => {
    triggerHaptic('warning')
    const confirmed = await dialog.confirm({
      title: 'Hapus Koleksi Beans',
      pesan: `Hapus "${entry.namaBeans}" dari rak Beans Journal? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (!confirmed) return

    await db.coffeeJournal.delete(entry.id)
    triggerHaptic('success')
    dialog.toast.success(`"${entry.namaBeans}" dihapus dari etalase`)
    navigate('/journal', { replace: true })
  }

  const notesList = entry.notes
    ? entry.notes
        .split(/[,;•\n]+/)
        .map((n) => n.trim())
        .filter(Boolean)
    : []

  const hargaPer100g =
    entry.harga && entry.beratGram && entry.beratGram > 0
      ? Math.round((entry.harga / entry.beratGram) * 100)
      : null

  return (
    <div className={styles.container}>
      {/* Top Bar */}
      <header className={styles.topBar}>
        <div className={styles.headerLeft}>
          <Link to="/journal" className={styles.backBtn} aria-label="Kembali ke Beans Journal">
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <span className={styles.topBarTitle}>Detail Beans</span>
        </div>
      </header>

      {/* Hero Spotlight Display */}
      <section className={styles.heroCard} aria-label="Tampilan bungkus kopi">
        <div className={styles.spotlightStage}>
          {entry.fotoDataUrl ? (
            <img
              src={entry.fotoDataUrl}
              alt={`Bungkus kopi ${entry.namaBeans}`}
              className={styles.heroBagImage}
            />
          ) : (
            <div className={styles.heroBagFallback}>
              <CoffeeBeanIcon size={44} weight="duotone" />
            </div>
          )}
        </div>

        <div className={styles.heroMeta}>
          <span className={styles.roasteryTag}>{entry.roastery || 'Roastery'}</span>
          <h1 className={styles.heroTitle}>{entry.namaBeans}</h1>
          <div className={styles.heroBadges}>
            {entry.profilRoasting && (
              <span className={styles.heroBadge}>{entry.profilRoasting}</span>
            )}
            {entry.proses && <span className={styles.heroBadge}>{entry.proses}</span>}
            {entry.beratGram ? (
              <span className={styles.heroBadge}>{entry.beratGram} gr</span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Spesifikasi Lengkap */}
      <section className={styles.sectionCard} aria-labelledby="heading-spec">
        <h2 id="heading-spec" className={styles.sectionTitle}>
          Informasi Beans
        </h2>

        <div className={styles.specGrid}>
          <div className={styles.specItem}>
            <div className={styles.specLabel}>
              <StorefrontIcon size={14} weight="bold" />
              <span>Roastery</span>
            </div>
            <span className={styles.specValue}>{entry.roastery || '-'}</span>
          </div>

          <div className={styles.specItem}>
            <div className={styles.specLabel}>
              <CalendarBlankIcon size={14} weight="bold" />
              <span>Tanggal Beli</span>
            </div>
            <span className={styles.specValue}>{formatTanggalId(entry.tanggalBeli)}</span>
          </div>

          <div className={styles.specItem}>
            <div className={styles.specLabel}>
              <DropIcon size={14} weight="bold" />
              <span>Proses</span>
            </div>
            <span className={styles.specValue}>{entry.proses || '-'}</span>
          </div>

          <div className={styles.specItem}>
            <div className={styles.specLabel}>
              <FlameIcon size={14} weight="bold" />
              <span>Profil Roasting</span>
            </div>
            <span className={styles.specValue}>{entry.profilRoasting || '-'}</span>
          </div>

          <div className={styles.specItem}>
            <div className={styles.specLabel}>
              <ScalesIcon size={14} weight="bold" />
              <span>Berat</span>
            </div>
            <span className={styles.specValue}>
              {entry.beratGram ? `${entry.beratGram} gr` : '-'}
            </span>
          </div>

          <div className={styles.specItem}>
            <div className={styles.specLabel}>
              <CurrencyCircleDollarIcon size={14} weight="bold" />
              <span>Harga</span>
            </div>
            <span className={styles.specValue}>
              {formatRupiah(entry.harga)}
              {hargaPer100g ? (
                <small className={styles.specSub}> ({formatRupiah(hargaPer100g)}/100g)</small>
              ) : null}
            </span>
          </div>
        </div>
      </section>

      {/* Tasting Notes */}
      {notesList.length > 0 && (
        <section className={styles.sectionCard} aria-labelledby="heading-notes">
          <div className={styles.sectionHeaderRow}>
            <SparkleIcon size={16} weight="fill" className={styles.accentIcon} />
            <h2 id="heading-notes" className={styles.sectionTitle}>
              Tasting Notes
            </h2>
          </div>
          <div className={styles.notesChips}>
            {notesList.map((note, idx) => (
              <span key={idx} className={styles.noteChip}>
                {note}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Catatan */}
      {entry.catatan && (
        <section className={styles.noteCard} aria-labelledby="heading-catatan">
          <div className={styles.noteHeader}>
            <LightbulbIcon size={15} weight="fill" />
            <span id="heading-catatan">Catatan</span>
          </div>
          <p className={styles.noteText}>{entry.catatan}</p>
        </section>
      )}

      {/* Bottom Actions */}
      <div className={styles.bottomActions}>
        <Button
          type="button"
          varian="secondary"
          onClick={() => {
            triggerHaptic('light')
            navigate(`/journal/edit/${entry.id}`)
          }}
        >
          <PencilSimpleIcon size={16} weight="bold" />
          <span>Edit</span>
        </Button>
        <Button type="button" varian="danger" onClick={handleDelete}>
          <TrashIcon size={16} weight="bold" />
          <span>Hapus</span>
        </Button>
      </div>
    </div>
  )
}
