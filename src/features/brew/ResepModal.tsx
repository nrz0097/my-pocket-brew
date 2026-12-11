import { useState, type FormEvent } from 'react'
import { PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { AksiLangkah, GrindSize, LangkahBrew, MetodeBrew, Grinder, TeknikBrew } from '../../db/types'

interface ResepModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: TeknikBrew | null
  metodeList: MetodeBrew[]
  grinderList: Grinder[]
}

const DEFAULT_LANGKAH: LangkahBrew[] = [
  { mulaiDetik: 0, aksi: 'bloom', targetAirGram: 50, catatan: 'Tuang spiral perlahan' },
  { mulaiDetik: 45, aksi: 'pour', targetAirGram: 120, catatan: 'Tuang melingkar rata' },
  { mulaiDetik: 90, aksi: 'pour', targetAirGram: 200, catatan: 'Tuang teratur ke tengah' },
  { mulaiDetik: 150, aksi: 'drawdown', targetAirGram: 240, catatan: 'Tunggu air turun habis' },
]

export function ResepModal({
  isOpen,
  onClose,
  itemToEdit,
  metodeList,
  grinderList,
}: ResepModalProps) {
  const dialog = useDialog()
  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [metodeId, setMetodeId] = useState(
    itemToEdit?.metodeId ?? (metodeList[0]?.id || ''),
  )
  const [grinderId, setGrinderId] = useState(itemToEdit?.grinderId ?? '')
  const [doseGram, setDoseGram] = useState(
    itemToEdit?.doseGram ? String(itemToEdit.doseGram) : '15',
  )
  const [grindSize, setGrindSize] = useState<GrindSize>(
    itemToEdit?.grindSize ?? 'medium-fine',
  )
  const [grindSetting, setGrindSetting] = useState(itemToEdit?.grindSetting ?? '')
  const [suhu, setSuhu] = useState(itemToEdit?.suhu ? String(itemToEdit.suhu) : '92')
  const [tastingNotes, setTastingNotes] = useState(itemToEdit?.tastingNotes ?? '')
  const [catatan, setCatatan] = useState(itemToEdit?.catatan ?? '')
  const [langkah, setLangkah] = useState<LangkahBrew[]>(
    itemToEdit?.langkah && itemToEdit.langkah.length > 0
      ? itemToEdit.langkah
      : DEFAULT_LANGKAH,
  )
  const [error, setError] = useState('')

  // Calculations
  const doseNum = parseFloat(doseGram) || 0
  const maxAir = langkah.reduce(
    (max, l) => Math.max(max, l.targetAirGram || 0),
    0,
  )
  const rasio = doseNum > 0 && maxAir > 0 ? (maxAir / doseNum).toFixed(1) : '-'

  const handleTambahLangkah = () => {
    const last = langkah[langkah.length - 1]
    const mulaiDetik = last ? last.mulaiDetik + 45 : 0
    const targetAirGram = last ? (last.targetAirGram || 0) + 50 : 50
    setLangkah([
      ...langkah,
      { mulaiDetik, aksi: 'pour', targetAirGram, catatan: '' },
    ])
  }

  const handleHapusLangkah = async (index: number) => {
    if (langkah.length <= 1) {
      await dialog.alert({
        title: 'Langkah Seduh Kosong',
        pesan: 'Resep harus memiliki minimal 1 langkah seduh.',
        varian: 'warning',
      })
      return
    }
    setLangkah(langkah.filter((_, i) => i !== index))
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
        varian: 'warning',
      })
      return
    }
    if (!metodeId) {
      setError('Pilih metode brew')
      await dialog.alert({
        title: 'Metode Belum Dipilih',
        pesan: 'Pilih metode alat seduh terlebih dahulu.',
        varian: 'warning',
      })
      return
    }
    if (doseNum <= 0) {
      setError('Dose kopi harus lebih besar dari 0')
      await dialog.alert({
        title: 'Dose Kopi Tidak Valid',
        pesan: 'Dose kopi harus diisi dengan angka lebih besar dari 0.',
        varian: 'warning',
      })
      return
    }

    try {
      if (itemToEdit) {
        await db.teknikBrew.update(itemToEdit.id, {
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
      } else {
        await db.teknikBrew.add({
          id: crypto.randomUUID(),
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
      }
      onClose()
    } catch (err) {
      setError('Gagal menyimpan resep')
      console.error(err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Ubah Resep Seduh' : 'Tambah Resep Manual Brew'}
    >
      <form noValidate onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <FormGroup label="Nama Resep / Teknik" id="resep-nama" helperText={error}>
          <Input
            id="resep-nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: V60 4:6 Kasuya / Origami Sweet Bloom"
            autoFocus
          />
        </FormGroup>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <FormGroup label="Metode Alat" id="resep-metode">
            <BottomSheetSelect
              id="resep-metode"
              label="Metode Alat Seduh"
              placeholder="Pilih metode…"
              value={metodeId}
              options={metodeList.map((m) => ({
                value: m.id,
                label: m.nama,
              }))}
              onChange={(val) => setMetodeId(val)}
            />
          </FormGroup>

          <FormGroup label="Dose Kopi (g)" id="resep-dose">
            <Input
              id="resep-dose"
              type="number"
              step="0.5"
              value={doseGram}
              onChange={(e) => setDoseGram(e.target.value)}
              placeholder="15"
            />
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <FormGroup label="Grinder (Opsional)" id="resep-grinder">
            <BottomSheetSelect
              id="resep-grinder"
              label="Grinder"
              placeholder="Pilih grinder…"
              value={grinderId}
              options={[
                { value: '', label: 'Tanpa Grinder / Lewati' },
                ...grinderList.map((g) => ({
                  value: g.id,
                  label: g.nama,
                })),
              ]}
              onChange={(val) => setGrinderId(val)}
            />
          </FormGroup>

          <FormGroup label="Setting Dialing" id="resep-grind-setting" helperText="Angka / desimal">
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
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
              step="0.5"
              value={suhu}
              onChange={(e) => setSuhu(e.target.value)}
              placeholder="92"
            />
          </FormGroup>
        </div>

        {/* Calculated Banner */}
        <div
          style={{
            background: 'var(--accent-tint)',
            border: '1px solid var(--accent)',
            borderRadius: 'var(--radius-control)',
            padding: 'var(--space-3) var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block' }}>
              Total Air Kumulatif
            </span>
            <strong style={{ fontSize: 'var(--text-md)', color: 'var(--text)' }}>
              {maxAir} g
            </strong>
          </div>
          <div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block' }}>
              Rasio Seduh
            </span>
            <strong style={{ fontSize: 'var(--text-lg)', color: 'var(--accent)' }}>
              1 : {rasio}
            </strong>
          </div>
        </div>

        {/* Structured Steps Builder */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>
              Langkah Tuang & Interval Waktu
            </span>
            <Button
              type="button"
              varian="secondary"
              ukuran="small"
              onClick={handleTambahLangkah}
            >
              <PlusIcon size={14} aria-hidden="true" />
              Tambah Langkah
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {langkah.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--surface-2)',
                  borderRadius: 'var(--radius-control)',
                  padding: 'var(--space-3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--accent)' }}>
                    Langkah #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleHapusLangkah(idx)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--danger)',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                    aria-label={`Hapus langkah ${idx + 1}`}
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 90px', gap: 'var(--space-2)' }}>
                  <div>
                    <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 2 }}>
                      Mulai (dtk)
                    </label>
                    <Input
                      type="number"
                      step="1"
                      min="0"
                      inputMode="numeric"
                      value={item.mulaiDetik}
                      onChange={(e) =>
                        handleUpdateLangkah(idx, 'mulaiDetik', parseInt(e.target.value, 10) || 0)
                      }
                      style={{ padding: '0 8px', minHeight: 38 }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 2 }}>
                      Aksi
                    </label>
                    <BottomSheetSelect
                      label="Aksi Seduh"
                      placeholder="Pilih aksi…"
                      value={item.aksi}
                      options={[
                        { value: 'bloom', label: 'Bloom', sublabel: 'Pembasahan awal' },
                        { value: 'pour', label: 'Pour', sublabel: 'Penuangan air' },
                        { value: 'swirl', label: 'Swirl', sublabel: 'Goyangkan server/dripper' },
                        { value: 'stir', label: 'Stir', sublabel: 'Aduk dengan sendok' },
                        { value: 'tunggu', label: 'Tunggu', sublabel: 'Jeda perkolasi' },
                        { value: 'drawdown', label: 'Drawdown', sublabel: 'Air turun habis' },
                      ]}
                      onChange={(val) => handleUpdateLangkah(idx, 'aksi', val as AksiLangkah)}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 2 }}>
                      Target (g)
                    </label>
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      value={item.targetAirGram || ''}
                      onChange={(e) =>
                        handleUpdateLangkah(idx, 'targetAirGram', parseFloat(e.target.value) || 0)
                      }
                      placeholder="g"
                      style={{ padding: '0 8px', minHeight: 38 }}
                    />
                  </div>
                </div>

                <div>
                  <Input
                    value={item.catatan || ''}
                    onChange={(e) => handleUpdateLangkah(idx, 'catatan', e.target.value)}
                    placeholder="Instruksi tuang (misal: tuang spiral cepat)"
                    style={{ minHeight: 36, fontSize: 'var(--text-xs)' }}
                  />
                </div>
              </div>
            ))}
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

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-3)' }}>
          <Button type="button" varian="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" varian="primary">
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  )
}

