import { useState, useRef, type FormEvent, type ChangeEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftIcon,
  CameraIcon,
  ImageIcon,
  TrashIcon,
  SparkleIcon,
  ArrowsLeftRightIcon,
  CheckIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { CoffeeJournalEntry } from '../../db/types'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { Skeleton } from '../../components/Skeleton'
import { useDialog } from '../../components/dialog'
import { triggerHaptic } from '../../lib/haptic'
import { hapusBackgroundOtomatis, prosesFotoAsliRingan } from './hapusBackground'
import styles from './FormJournalPage.module.css'

const PROSES_OPSI = ['Washed', 'Natural', 'Honey', 'Anaerobic', 'Wet-Hulled', 'Experimental']
const ROAST_OPSI = ['Light', 'Light-Medium', 'Medium', 'Medium-Dark', 'Dark', 'Omni']
const BERAT_PRESET = [100, 200, 250, 500, 1000]

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function FormJournalPage() {
  const { id } = useParams<{ id?: string }>()
  const existingEntry = useLiveQuery(
    async () => (id ? ((await db.coffeeJournal.get(id)) ?? null) : null),
    [id],
  )

  if (id && existingEntry === undefined) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', paddingTop: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }}>
          <Skeleton width="45%" height="24px" />
          <Skeleton width="100%" height="200px" radius="var(--radius-card)" />
          <Skeleton width="100%" height="240px" radius="var(--radius-card)" />
        </div>
      </div>
    )
  }

  return <FormJournalInner key={existingEntry?.id || 'new'} existingEntry={existingEntry ?? null} />
}

function FormJournalInner({ existingEntry }: { existingEntry: CoffeeJournalEntry | null }) {
  const navigate = useNavigate()
  const dialog = useDialog()
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const [namaBeans, setNamaBeans] = useState(existingEntry?.namaBeans ?? '')
  const [roastery, setRoastery] = useState(existingEntry?.roastery ?? '')
  const [tanggalBeli, setTanggalBeli] = useState(existingEntry?.tanggalBeli ?? getTodayIso())
  const [proses, setProses] = useState(existingEntry?.proses ?? '')
  const [profilRoasting, setProfilRoasting] = useState(existingEntry?.profilRoasting ?? '')
  const [beratGram, setBeratGram] = useState(
    existingEntry?.beratGram ? String(existingEntry.beratGram) : '200',
  )
  const [harga, setHarga] = useState(existingEntry?.harga ? String(existingEntry.harga) : '')
  const [notes, setNotes] = useState(existingEntry?.notes ?? '')
  const [catatan, setCatatan] = useState(existingEntry?.catatan ?? '')

  // Photo & background removal state
  const [cutoutDataUrl, setCutoutDataUrl] = useState<string>(existingEntry?.fotoDataUrl ?? '')
  const [originalDataUrl, setOriginalDataUrl] = useState<string>('')
  const [useOriginal, setUseOriginal] = useState(false)
  const [bgMethod, setBgMethod] = useState<'ai' | 'canvas' | 'original' | null>(null)
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)
  const [progressPercent, setProgressPercent] = useState(0)
  const [progressStage, setProgressStage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const activePhotoUrl = useOriginal && originalDataUrl ? originalDataUrl : cutoutDataUrl

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    triggerHaptic('light')
    setIsProcessingPhoto(true)
    setProgressPercent(5)
    setProgressStage('Membaca gambar…')
    setUseOriginal(false)

    try {
      // Siapkan versi asli ringan agar user bisa membandingkan atau beralih jika perlu
      const origUrl = await prosesFotoAsliRingan(file)
      setOriginalDataUrl(origUrl)

      const result = await hapusBackgroundOtomatis(file, {
        onProgress: (percent, stage) => {
          setProgressPercent(percent)
          setProgressStage(stage)
        },
      })

      setCutoutDataUrl(result.dataUrl)
      setBgMethod(result.method)
      triggerHaptic('success')
      dialog.toast.success(
        result.method === 'ai'
          ? 'Background berhasil dihapus otomatis!'
          : 'Background dihapus (mode offline)',
      )
    } catch (err) {
      console.error('Gagal memproses foto bungkus kopi:', err)
      dialog.toast.error('Gagal memproses gambar. Coba foto lain.')
    } finally {
      setIsProcessingPhoto(false)
    }
  }

  const handleClearPhoto = () => {
    triggerHaptic('light')
    setCutoutDataUrl('')
    setOriginalDataUrl('')
    setUseOriginal(false)
    setBgMethod(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isProcessingPhoto || isSubmitting) return

    const trimmedNama = namaBeans.trim()
    const trimmedRoastery = roastery.trim()

    if (!trimmedNama) {
      await dialog.alert({
        title: 'Nama Beans Kosong',
        pesan: 'Masukkan nama beans kopi terlebih dahulu.',
        varian: 'warning',
      })
      return
    }

    if (!trimmedRoastery) {
      await dialog.alert({
        title: 'Roastery Kosong',
        pesan: 'Masukkan nama roastery terlebih dahulu.',
        varian: 'warning',
      })
      return
    }

    setIsSubmitting(true)
    try {
      const parsedBerat = beratGram.trim() ? Number(beratGram) : undefined
      const parsedHarga = harga.trim() ? Number(harga.replace(/[^\d]/g, '')) : undefined
      const now = Date.now()

      const entry: CoffeeJournalEntry = {
        id: existingEntry?.id ?? crypto.randomUUID(),
        namaBeans: trimmedNama,
        roastery: trimmedRoastery,
        tanggalBeli: tanggalBeli || getTodayIso(),
        proses: proses.trim() || undefined,
        profilRoasting: profilRoasting.trim() || undefined,
        beratGram:
          parsedBerat !== undefined && Number.isFinite(parsedBerat) && parsedBerat > 0
            ? parsedBerat
            : undefined,
        harga:
          parsedHarga !== undefined && Number.isFinite(parsedHarga) && parsedHarga > 0
            ? parsedHarga
            : undefined,
        notes: notes.trim() || undefined,
        catatan: catatan.trim() || undefined,
        fotoDataUrl: activePhotoUrl || undefined,
        dibuatPada: existingEntry?.dibuatPada ?? now,
        updatedAt: now,
      }

      await db.coffeeJournal.put(entry)
      triggerHaptic('success')
      dialog.toast.success(
        existingEntry
          ? `"${entry.namaBeans}" berhasil diperbarui`
          : `"${entry.namaBeans}" ditambahkan ke etalase`,
      )
      navigate(`/journal/${entry.id}`, { replace: true })
    } catch (err) {
      console.error('Gagal menyimpan Beans Journal:', err)
      dialog.toast.error('Gagal menyimpan data Beans Journal')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      {/* Top Bar */}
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
          <span className={styles.topBarTitle}>
            {existingEntry ? 'Edit Beans Journal' : 'Tambah Beans Journal'}
          </span>
        </div>
      </header>

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* 1. Foto Bungkus Kopi + Auto Remove Background */}
        <section className={styles.photoCard} aria-label="Foto bungkus kopi">
          <div className={styles.photoHeader}>
            <span className={styles.photoTitle}>Foto Bungkus Kopi</span>
            {bgMethod && !useOriginal && (
              <span className={styles.methodBadge}>
                <SparkleIcon size={12} weight="fill" />
                <span>{bgMethod === 'ai' ? 'AI Cutout' : 'Offline Cutout'}</span>
              </span>
            )}
          </div>

          {/* Preview Stage */}
          <div className={styles.previewStage}>
            {isProcessingPhoto ? (
              <div className={styles.processingBox} aria-live="polite">
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className={styles.progressLabel}>
                  {progressStage} ({progressPercent}%)
                </span>
              </div>
            ) : activePhotoUrl ? (
              <div className={styles.bagPreviewWrap}>
                <img
                  src={activePhotoUrl}
                  alt="Pratinjau bungkus kopi"
                  className={styles.bagPreviewImg}
                />
                <div className={styles.miniShelfPlank} aria-hidden="true" />
              </div>
            ) : (
              <div className={styles.emptyPhotoBox}>
                <CameraIcon size={32} weight="duotone" className={styles.emptyPhotoIcon} />
                <p className={styles.emptyPhotoText}>
                  Ambil foto bungkus kopi, background otomatis dihapus agar rapi di rak etalase.
                </p>
              </div>
            )}
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className={styles.hiddenInput}
            onChange={handleFileSelected}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className={styles.hiddenInput}
            onChange={handleFileSelected}
          />

          {/* Action Buttons for Photo */}
          <div className={styles.photoActions}>
            <button
              type="button"
              className={styles.photoBtnPrimary}
              onClick={() => cameraInputRef.current?.click()}
              disabled={isProcessingPhoto}
            >
              <CameraIcon size={17} weight="bold" />
              <span>Kamera</span>
            </button>
            <button
              type="button"
              className={styles.photoBtnSecondary}
              onClick={() => galleryInputRef.current?.click()}
              disabled={isProcessingPhoto}
            >
              <ImageIcon size={17} weight="bold" />
              <span>Galeri</span>
            </button>
          </div>

          {activePhotoUrl && !isProcessingPhoto && (
            <div className={styles.photoSubActions}>
              {originalDataUrl && cutoutDataUrl && (
                <button
                  type="button"
                  className={styles.textActionBtn}
                  onClick={() => setUseOriginal((prev) => !prev)}
                >
                  <ArrowsLeftRightIcon size={14} weight="bold" />
                  <span>{useOriginal ? 'Pakai Hasil Hapus BG' : 'Pakai Foto Asli'}</span>
                </button>
              )}
              <button
                type="button"
                className={styles.textActionDanger}
                onClick={handleClearPhoto}
              >
                <TrashIcon size={14} weight="bold" />
                <span>Hapus Foto</span>
              </button>
            </div>
          )}
        </section>

        {/* 2. Identitas Beans */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>Data Beans</h2>

          <FormGroup label="Nama Beans *" id="cj-nama">
            <Input
              id="cj-nama"
              type="text"
              placeholder="Contoh: Ethiopia Guji Hambela"
              value={namaBeans}
              onChange={(e) => setNamaBeans(e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup label="Roastery *" id="cj-roastery">
            <Input
              id="cj-roastery"
              type="text"
              placeholder="Contoh: Fugol Coffee Roasters"
              value={roastery}
              onChange={(e) => setRoastery(e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup label="Tanggal Beli" id="cj-tanggal">
            <Input
              id="cj-tanggal"
              type="date"
              value={tanggalBeli}
              onChange={(e) => setTanggalBeli(e.target.value)}
            />
          </FormGroup>
        </section>

        {/* 3. Proses & Profil Roasting */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>Proses & Roasting</h2>

          <FormGroup label="Proses" id="cj-proses">
            <Input
              id="cj-proses"
              type="text"
              placeholder="Contoh: Washed, Natural, Honey..."
              value={proses}
              onChange={(e) => setProses(e.target.value)}
            />
            <div className={styles.chipRow}>
              {PROSES_OPSI.map((opsi) => (
                <button
                  key={opsi}
                  type="button"
                  className={`${styles.quickChip} ${proses.toLowerCase() === opsi.toLowerCase() ? styles.quickChipActive : ''}`}
                  onClick={() => {
                    triggerHaptic('light')
                    setProses(opsi)
                  }}
                >
                  {opsi}
                </button>
              ))}
            </div>
          </FormGroup>

          <FormGroup label="Profil Roasting" id="cj-roast">
            <Input
              id="cj-roast"
              type="text"
              placeholder="Contoh: Light-Medium, Medium..."
              value={profilRoasting}
              onChange={(e) => setProfilRoasting(e.target.value)}
            />
            <div className={styles.chipRow}>
              {ROAST_OPSI.map((opsi) => (
                <button
                  key={opsi}
                  type="button"
                  className={`${styles.quickChip} ${profilRoasting.toLowerCase() === opsi.toLowerCase() ? styles.quickChipActive : ''}`}
                  onClick={() => {
                    triggerHaptic('light')
                    setProfilRoasting(opsi)
                  }}
                >
                  {opsi}
                </button>
              ))}
            </div>
          </FormGroup>
        </section>

        {/* 4. Berat & Harga */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>Berat & Harga</h2>

          <div className={styles.twoCol}>
            <FormGroup label="Berat (gr)" id="cj-berat">
              <Input
                id="cj-berat"
                type="number"
                inputMode="numeric"
                min="1"
                placeholder="200"
                value={beratGram}
                onChange={(e) => setBeratGram(e.target.value)}
              />
            </FormGroup>

            <FormGroup label="Harga (Rp)" id="cj-harga">
              <Input
                id="cj-harga"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="145000"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
              />
            </FormGroup>
          </div>

          <div className={styles.chipRow}>
            {BERAT_PRESET.map((gr) => (
              <button
                key={gr}
                type="button"
                className={`${styles.quickChip} ${beratGram === String(gr) ? styles.quickChipActive : ''}`}
                onClick={() => {
                  triggerHaptic('light')
                  setBeratGram(String(gr))
                }}
              >
                {gr >= 1000 ? `${gr / 1000} kg` : `${gr} gr`}
              </button>
            ))}
          </div>
        </section>

        {/* 5. Tasting Notes & Catatan */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>Notes & Catatan</h2>

          <FormGroup label="Tasting Notes (pisahkan dengan koma)" id="cj-notes">
            <Input
              id="cj-notes"
              type="text"
              placeholder="Contoh: Strawberry, Jasmine, Brown Sugar"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Catatan" id="cj-catatan">
            <Textarea
              id="cj-catatan"
              rows={3}
              placeholder="Kesan rasa, resep favorit, atau catatan seduh..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </FormGroup>
        </section>

        {/* Submit Button */}
        <div className={styles.submitRow}>
          <Button
            type="button"
            varian="secondary"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            type="submit"
            varian="primary"
            disabled={isProcessingPhoto || isSubmitting}
          >
            <CheckIcon size={17} weight="bold" />
            <span>{isSubmitting ? 'Menyimpan…' : 'Simpan'}</span>
          </Button>
        </div>
      </form>
    </div>
  )
}
