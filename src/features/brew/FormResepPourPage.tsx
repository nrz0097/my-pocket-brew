import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useDialog } from '../../components/dialog'
import { MetodeBrewModal } from '../data/MetodeBrewModal'
import { db } from '../../db/db'
import type { AksiLangkah, GrindSize, LangkahBrew } from '../../db/types'
import {
  formatWaktu,
  formatInterval,
  parseWaktuKeDetik,
} from '../../lib/waktuBrew'
import { bacaMetodeAktifId, bacaGrinderAktifId } from '../../lib/masterAktif'
import styles from './FormResepPourPage.module.css'

interface TimeMinuteInputProps {
  valueDetik: number
  onChangeDetik: (detik: number) => void
  placeholder?: string
  label?: string
}

function TimeMinuteInput({ valueDetik, onChangeDetik, placeholder = '00:00', label }: TimeMinuteInputProps) {
  const [text, setText] = useState(() => formatWaktu(valueDetik))

  useEffect(() => {
    setText(formatWaktu(valueDetik))
  }, [valueDetik])

  const handleBlur = () => {
    const d = parseWaktuKeDetik(text)
    onChangeDetik(d)
    setText(formatWaktu(d))
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setText(val)
    const d = parseWaktuKeDetik(val)
    onChangeDetik(d)
  }

  return (
    <div>
      {label && <label className={styles.miniLabel}>{label}</label>}
      <Input
        type="text"
        inputMode="numeric"
        value={text}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        style={{
          padding: '0 8px',
          minHeight: 38,
          fontVariantNumeric: 'tabular-nums',
          textAlign: 'center',
          fontWeight: 700,
        }}
      />
    </div>
  )
}

const DEFAULT_LANGKAH: LangkahBrew[] = [
  { mulaiDetik: 0, selesaiDetik: 45, durasiDetik: 45, aksi: 'bloom', targetAirGram: 50, catatan: 'Tuang spiral perlahan' },
  { mulaiDetik: 45, selesaiDetik: 50, durasiDetik: 5, aksi: 'tunggu', targetAirGram: 50, catatan: 'Jeda perkolasi' },
  { mulaiDetik: 50, selesaiDetik: 90, durasiDetik: 40, aksi: 'pour', targetAirGram: 130, catatan: 'Tuang melingkar rata' },
  { mulaiDetik: 90, selesaiDetik: 150, durasiDetik: 60, aksi: 'drawdown', targetAirGram: 225, catatan: 'Tunggu air turun habis' },
]

export function FormResepPourPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const metodeList = useLiveQuery(() => db.metodeBrew.toArray())
  const grinderList = useLiveQuery(() => db.grinder.filter((g) => !g.arsip).toArray())
  const existingResep = useLiveQuery(() => (id ? db.teknikBrew.get(id) : undefined), [id])

  const activeMetodeId = bacaMetodeAktifId()
  const activeGrinderId = bacaGrinderAktifId()

  const [nama, setNama] = useState('')
  const [metodeId, setMetodeId] = useState(() => (id ? '' : activeMetodeId || ''))
  const [grinderId, setGrinderId] = useState(() => (id ? '' : activeGrinderId || ''))
  const [doseGram, setDoseGram] = useState('15')
  const [grindSize, setGrindSize] = useState<GrindSize>('medium-fine')
  const [grindSetting, setGrindSetting] = useState('')
  const [suhu, setSuhu] = useState('92')
  const [tastingNotes, setTastingNotes] = useState('')
  const [catatan, setCatatan] = useState('')
  const [langkah, setLangkah] = useState<LangkahBrew[]>(DEFAULT_LANGKAH)
  const [modalMetodeOpen, setModalMetodeOpen] = useState(false)
  const [error, setError] = useState('')
  const [isInitialized, setIsInitialized] = useState(false)

  // Prefill data if editing
  useEffect(() => {
    if (id && existingResep && !isInitialized) {
      setNama(existingResep.nama)
      setMetodeId(existingResep.metodeId)
      setGrinderId(existingResep.grinderId || '')
      setDoseGram(String(existingResep.doseGram))
      setGrindSize(existingResep.grindSize)
      setGrindSetting(existingResep.grindSetting || '')
      setSuhu(String(existingResep.suhu))
      setTastingNotes(existingResep.tastingNotes || '')
      setCatatan(existingResep.catatan || '')
      if (existingResep.langkah && existingResep.langkah.length > 0) {
        const normalized = existingResep.langkah.map((l, idx, arr) => {
          const next = arr[idx + 1]
          const selesai =
            l.selesaiDetik !== undefined
              ? l.selesaiDetik
              : next
                ? next.mulaiDetik
                : l.mulaiDetik + 45
          const durasi =
            l.durasiDetik !== undefined ? l.durasiDetik : Math.max(0, selesai - l.mulaiDetik)
          return { ...l, selesaiDetik: selesai, durasiDetik: durasi }
        })
        setLangkah(normalized)
      }
      setIsInitialized(true)
    } else if (!id && metodeList && metodeList.length > 0 && !metodeId) {
      const defaultMetode =
        (activeMetodeId && metodeList.some((m) => m.id === activeMetodeId)
          ? activeMetodeId
          : metodeList[0]?.id) || ''
      setMetodeId(defaultMetode)
      if (activeGrinderId && !grinderId && grinderList?.some((g) => g.id === activeGrinderId)) {
        setGrinderId(activeGrinderId)
      }
    }
  }, [id, existingResep, isInitialized, metodeList, metodeId, activeMetodeId, activeGrinderId, grinderId, grinderList])

  // Calculations
  const doseNum = parseFloat(doseGram) || 0
  const maxAir = langkah.reduce(
    (max, l) => Math.max(max, l.targetAirGram || 0),
    0,
  )
  const rasio = doseNum > 0 && maxAir > 0 ? (maxAir / doseNum).toFixed(1) : '-'

  const handleTambahLangkah = () => {
    const last = langkah[langkah.length - 1]
    const mulaiDetik = last ? (last.selesaiDetik ?? last.mulaiDetik + 45) : 0
    const durasiDetik = 45
    const selesaiDetik = mulaiDetik + durasiDetik
    const targetAirGram = last ? (last.targetAirGram || 0) + 50 : 50
    const aksi: AksiLangkah = last
      ? last.aksi === 'bloom'
        ? 'pour'
        : last.aksi === 'pour'
        ? 'drawdown'
        : 'pour'
      : 'bloom'
    setLangkah([
      ...langkah,
      { mulaiDetik, selesaiDetik, durasiDetik, aksi, targetAirGram, catatan: '' },
    ])
  }

  const handleHapusLangkah = async (index: number) => {
    if (langkah.length <= 1) {
      await dialog.alert({
        title: 'Langkah Seduh',
        pesan: 'Resep harus memiliki minimal 1 langkah seduh.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }
    setLangkah(langkah.filter((_, i) => i !== index))
  }

  const handleUpdateMulai = (index: number, m: number) => {
    setLangkah((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l
        const currentSelesai = l.selesaiDetik ?? l.mulaiDetik + (l.durasiDetik || 45)
        const newSelesai = Math.max(m, currentSelesai)
        const durasi = Math.max(0, newSelesai - m)
        return { ...l, mulaiDetik: m, selesaiDetik: newSelesai, durasiDetik: durasi }
      }),
    )
  }

  const handleUpdateSelesai = (index: number, s: number) => {
    setLangkah((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l
        const durasi = Math.max(0, s - l.mulaiDetik)
        return { ...l, selesaiDetik: s, durasiDetik: durasi }
      }),
    )
  }

  const handleUpdateLangkah = (
    index: number,
    field: keyof LangkahBrew,
    value: unknown,
  ) => {
    setLangkah(
      langkah.map((l, i) => (i === index ? { ...l, [field]: value } : l)),
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!nama.trim()) {
      setError('Nama teknik/resep wajib diisi')
      await dialog.alert({
        title: 'Nama Resep Kosong',
        pesan: 'Nama resep atau teknik pouring wajib diisi.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }
    if (!metodeId) {
      setError('Pilih metode brew')
      await dialog.alert({
        title: 'Metode Belum Dipilih',
        pesan: 'Pilih metode alat seduh terlebih dahulu.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }
    if (doseNum <= 0) {
      setError('Dose kopi harus lebih besar dari 0')
      await dialog.alert({
        title: 'Dose Kopi Tidak Valid',
        pesan: 'Dose kopi harus diisi dengan angka lebih besar dari 0.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }

    try {
      if (id && existingResep) {
        await db.teknikBrew.update(id, {
          nama: nama.trim(),
          metodeId,
          grinderId: grinderId || undefined,
          doseGram: doseNum,
          grindSize,
          grindSetting: grindSetting.trim() || undefined,
          suhu: parseFloat(suhu) || 92,
          langkah,
          tastingNotes: tastingNotes.trim() || undefined,
          catatan: catatan.trim() || undefined,
        })
        dialog.toast.success('Resep pouring berhasil diperbarui')
        navigate(`/brew/${id}`, { replace: true })
      } else {
        const newId = crypto.randomUUID()
        await db.teknikBrew.add({
          id: newId,
          nama: nama.trim(),
          metodeId,
          grinderId: grinderId || undefined,
          doseGram: doseNum,
          grindSize,
          grindSetting: grindSetting.trim() || undefined,
          suhu: parseFloat(suhu) || 92,
          langkah,
          tastingNotes: tastingNotes.trim() || undefined,
          catatan: catatan.trim() || undefined,
        })
        dialog.toast.success('Resep pouring baru berhasil dicatat')
        navigate('/brew', { replace: true })
      }
    } catch (err) {
      setError('Gagal menyimpan resep')
      console.error(err)
    }
  }

  const isEdit = Boolean(id)

  return (
    <div className={styles.container}>
      {/* Header Top Bar */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to={isEdit ? `/brew/${id}` : '/brew'} className={styles.backBtn} aria-label="Kembali ke Pour">
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{isEdit ? 'Ubah Resep' : 'Catat Resep'}</h1>
            <p className={styles.subtitle}>
              {isEdit ? 'Perbarui parameter seduh' : 'Manual brew pouring'}
            </p>
          </div>
        </div>
      </header>

      <form noValidate onSubmit={handleSubmit} autoComplete="off" className={styles.form}>
        <FormGroup label="Nama Resep / Teknik *" id="resep-nama" helperText={error}>
          <Input
            id="resep-nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: V60 4:6 Kasuya / Origami Sweet Bloom"
            required
            autoFocus={!isEdit}
          />
        </FormGroup>

        <div className={styles.grid2}>
          <div>
            <div className={styles.fieldLabelRow}>
              <label htmlFor="resep-metode" className={styles.fieldLabel}>
                Metode Alat *
              </label>
              <button
                type="button"
                className={styles.addInlineBtn}
                onClick={() => setModalMetodeOpen(true)}
                title="Tambah metode alat seduh baru"
              >
                <PlusIcon size={12} weight="bold" />
                <span>Tambah</span>
              </button>
            </div>
            <BottomSheetSelect
              id="resep-metode"
              label="Metode Alat Seduh"
              placeholder="Pilih metode…"
              value={metodeId}
              options={(metodeList || []).map((m) => ({
                value: m.id,
                label: m.nama,
                badge: m.id === activeMetodeId ? 'Aktif' : undefined,
              }))}
              onChange={(val) => setMetodeId(val)}
            />
          </div>

          <FormGroup label="Dose Kopi (g) *" id="resep-dose">
            <Input
              id="resep-dose"
              type="number"
              step="0.5"
              value={doseGram}
              onChange={(e) => setDoseGram(e.target.value)}
              placeholder="15"
              required
            />
          </FormGroup>
        </div>

        <div className={styles.grid2}>
          <FormGroup label="Grinder (Opsional)" id="resep-grinder">
            <BottomSheetSelect
              id="resep-grinder"
              label="Grinder"
              placeholder="Pilih grinder…"
              value={grinderId}
              options={[
                { value: '', label: 'Tanpa Grinder / Lewati' },
                ...(grinderList || []).map((g) => ({
                  value: g.id,
                  label: g.nama,
                  badge: g.id === activeGrinderId ? 'Aktif' : undefined,
                })),
              ]}
              onChange={(val) => setGrinderId(val)}
            />
          </FormGroup>

          <FormGroup label="Setting Dialing" id="resep-grind-setting">
            <Input
              id="resep-grind-setting"
              type="number"
              step="any"
              inputMode="decimal"
              value={grindSetting}
              onChange={(e) => setGrindSetting(e.target.value)}
              placeholder="Misal: 2.6 atau 24"
            />
          </FormGroup>
        </div>

        <div className={styles.grid2}>
          <FormGroup label="Grind Size" id="resep-grind-size">
            <BottomSheetSelect
              id="resep-grind-size"
              label="Grind Size"
              placeholder="Pilih grind size…"
              value={grindSize}
              options={[
                { value: 'fine', label: 'Fine', sublabel: 'Espresso / Tubruk' },
                { value: 'medium-fine', label: 'Medium-Fine', sublabel: 'Moka Pot / AeroPress' },
                { value: 'medium', label: 'Medium', sublabel: 'Pour Over / V60' },
                { value: 'coarse', label: 'Coarse', sublabel: 'Cold Brew / French Press' },
              ]}
              onChange={(val) => setGrindSize(val as GrindSize)}
            />
          </FormGroup>

          <FormGroup label="Suhu Air (°C)" id="resep-suhu">
            <Input
              id="resep-suhu"
              type="number"
              value={suhu}
              onChange={(e) => setSuhu(e.target.value)}
              placeholder="92"
            />
          </FormGroup>
        </div>

        {/* Info Rasio Box */}
        <div className={styles.ratioBanner}>
          <div>
            <span className={styles.ratioLabel}>Target Air Total:</span>
            <span className={styles.ratioValue}> {maxAir}g</span>
          </div>
          <div>
            <span className={styles.ratioLabel}>Perkiraan Rasio:</span>
            <span className={styles.ratioHighlight}> 1:{rasio}</span>
          </div>
        </div>

        {/* Steps / Langkah Seduh */}
        <div className={styles.stepSection}>
          <div className={styles.stepHeader}>
            <div className={styles.stepTitleGroup}>
              <h3 className={styles.stepTitle}>Tahapan Pouring</h3>
              <p className={styles.stepSubtitle}>Atur urutan waktu seduh (menit) & target timbangan air</p>
            </div>
            <Button
              type="button"
              varian="secondary"
              ukuran="small"
              onClick={handleTambahLangkah}
              title="Tambah tahapan pouring"
            >
              <PlusIcon size={14} weight="bold" />
              <span>Tambah</span>
            </Button>
          </div>

          <div className={styles.stepList}>
            {langkah.map((item, idx) => {
              const mulai = item.mulaiDetik
              const selesai =
                item.selesaiDetik !== undefined
                  ? item.selesaiDetik
                  : mulai + (item.durasiDetik || 45)

              return (
                <div key={idx} className={styles.stepCard}>
                  <div className={styles.stepCardTop}>
                    <div className={styles.stepCardMeta}>
                      <span className={styles.stepIndex}>#{idx + 1}</span>
                      <span className={styles.stepIntervalBadge}>
                        {formatInterval(mulai, selesai, 'menit')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleHapusLangkah(idx)}
                      className={styles.deleteStepBtn}
                      aria-label={`Hapus tahapan nomor ${idx + 1}`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>

                  {/* Row 1: Waktu Mulai & Waktu Akhir (Format Menit mm:ss) */}
                  <div className={styles.stepTimeGrid}>
                    <TimeMinuteInput
                      label="Waktu Mulai"
                      valueDetik={mulai}
                      onChangeDetik={(m) => handleUpdateMulai(idx, m)}
                      placeholder="00:00"
                    />

                    <TimeMinuteInput
                      label="Waktu Akhir"
                      valueDetik={selesai}
                      onChangeDetik={(s) => handleUpdateSelesai(idx, s)}
                      placeholder="00:45"
                    />
                  </div>

                  {/* Row 2: Aksi Seduh & Target Air */}
                  <div className={styles.stepActionGrid}>
                    <div>
                      <label className={styles.miniLabel}>Aksi</label>
                      <BottomSheetSelect
                        label="Aksi Seduh"
                        placeholder="Pilih aksi…"
                        value={item.aksi}
                        options={[
                          { value: 'bloom', label: 'Bloom', sublabel: 'Pembasahan awal kopi' },
                          { value: 'tunggu', label: 'Tunggu', sublabel: 'Jeda perkolasi / istirahat' },
                          { value: 'pour', label: 'Pour', sublabel: 'Penuangan air seduh' },
                          { value: 'swirl', label: 'Swirl', sublabel: 'Pusingkan dripper' },
                          { value: 'stir', label: 'Stir', sublabel: 'Aduk lembut dengan sendok' },
                          { value: 'drawdown', label: 'Drawdown', sublabel: 'Tiriskan air turun tuntas' },
                        ]}
                        onChange={(val) => handleUpdateLangkah(idx, 'aksi', val as AksiLangkah)}
                      />
                    </div>

                    <div>
                      <label className={styles.miniLabel}>Target Air (g)</label>
                      <Input
                        type="number"
                        inputMode="numeric"
                        value={item.targetAirGram ?? ''}
                        onChange={(e) =>
                          handleUpdateLangkah(
                            idx,
                            'targetAirGram',
                            parseInt(e.target.value, 10) || 0,
                          )
                        }
                        placeholder="Misal: 50"
                        style={{ padding: '0 8px', minHeight: 38 }}
                      />
                    </div>
                  </div>

                  {/* Row 3: Instruksi Tambahan */}
                  <div style={{ marginTop: 'var(--space-2)' }}>
                    <Input
                      value={item.catatan || ''}
                      onChange={(e) => handleUpdateLangkah(idx, 'catatan', e.target.value)}
                      placeholder="Instruksi tuang (misal: tuang spiral perlahan)"
                      style={{ minHeight: 36, fontSize: 'var(--text-xs)' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <FormGroup label="Tasting Notes" id="resep-tasting">
          <Input
            id="resep-tasting"
            value={tastingNotes}
            onChange={(e) => setTastingNotes(e.target.value)}
            placeholder="Contoh: Jasmine, bergamot, peach sweetness"
          />
        </FormGroup>

        <FormGroup label="Catatan Tambahan" id="resep-catatan">
          <Textarea
            id="resep-catatan"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Tips ekstraksi atau filter paper yang direkomendasikan"
          />
        </FormGroup>

        <div className={styles.actions}>
          <Button
            type="button"
            varian="secondary"
            onClick={() => navigate(isEdit ? `/brew/${id}` : '/brew')}
          >
            Batal
          </Button>
          <Button type="submit" varian="primary">
            Simpan
          </Button>
        </div>
      </form>

      {modalMetodeOpen && (
        <MetodeBrewModal
          isOpen={modalMetodeOpen}
          onClose={() => setModalMetodeOpen(false)}
          itemToEdit={null}
          onSuccess={(mBaru) => setMetodeId(mBaru.id)}
        />
      )}
    </div>
  )
}

