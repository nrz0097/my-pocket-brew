import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { Ekstraksi, GrindSize, JumlahShot, Beans, Mesin, Grinder, Barista } from '../../db/types'

interface EditKalibrasiModalProps {
  isOpen: boolean
  onClose: () => void
  shot: Ekstraksi
  beansList: Beans[]
  mesins: Mesin[]
  grinders: Grinder[]
  baristas: Barista[]
}

export function EditKalibrasiModal({
  isOpen,
  onClose,
  shot,
  beansList,
  mesins,
  grinders,
  baristas,
}: EditKalibrasiModalProps) {
  const dialog = useDialog()

  const [beansId, setBeansId] = useState(shot.beansId)
  const [mesinId, setMesinId] = useState(shot.mesinId)
  const [grinderId, setGrinderId] = useState(shot.grinderId || '')
  const [baristaId, setBaristaId] = useState(shot.baristaId)
  const [doseGram, setDoseGram] = useState(String(shot.doseGram))
  const [yieldGram, setYieldGram] = useState(String(shot.yieldGram))
  const [tipeShot, setTipeShot] = useState<JumlahShot>(shot.shot)
  const [grindSize, setGrindSize] = useState<GrindSize>(shot.grindSize)
  const [grindSetting, setGrindSetting] = useState(shot.grindSetting || '')
  const [durasiDetik, setDurasiDetik] = useState(String(shot.durasiDetik))
  const [suhu, setSuhu] = useState(shot.suhu ? String(shot.suhu) : '')
  const [rasa, setRasa] = useState(shot.rasa || '')
  const [catatan, setCatatan] = useState(shot.catatan || '')
  const [acuan, setAcuan] = useState(Boolean(shot.acuan))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const dVal = parseFloat(doseGram) || 0
    const yVal = parseFloat(yieldGram) || 0

    if (dVal <= 0 || yVal <= 0) {
      await dialog.alert({
        title: 'Input Tidak Valid',
        pesan: 'Dose dan Yield harus berupa angka lebih dari 0.',
        varian: 'warning',
      })
      return
    }

    if (acuan && !shot.acuan) {
      const existingAcuan = await db.ekstraksi
        .filter((ex) => ex.beansId === beansId && Boolean(ex.acuan))
        .toArray()
      for (const item of existingAcuan) {
        await db.ekstraksi.update(item.id, { acuan: false })
      }
    }

    await db.ekstraksi.update(shot.id, {
      beansId,
      mesinId,
      grinderId: grinderId || undefined,
      baristaId,
      doseGram: dVal,
      yieldGram: yVal,
      shot: tipeShot,
      grindSize,
      grindSetting: grindSetting.trim() || undefined,
      durasiDetik: parseFloat(durasiDetik) || 0,
      suhu: parseFloat(suhu) || undefined,
      rasa: rasa.trim() || undefined,
      catatan: catatan.trim() || undefined,
      acuan,
    })

    dialog.toast.success('Data kalibrasi berhasil diperbarui!')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} judul="Edit Data Kalibrasi">
      <form noValidate onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <FormGroup label="Biji Kopi (Beans)" id="edit-beans">
          <BottomSheetSelect
            id="edit-beans"
            label="Biji Kopi (Beans)"
            placeholder="Pilih beans…"
            value={beansId}
            options={beansList.map((b) => ({
              value: b.id,
              label: b.nama,
              sublabel: b.roastery,
            }))}
            onChange={(val) => setBeansId(val)}
          />
        </FormGroup>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)' }}>
          <FormGroup label="Mesin" id="edit-mesin">
            <BottomSheetSelect
              id="edit-mesin"
              label="Mesin Espresso"
              placeholder="Pilih mesin…"
              value={mesinId}
              options={mesins.map((m) => ({ value: m.id, label: m.nama }))}
              onChange={(val) => setMesinId(val)}
            />
          </FormGroup>

          <FormGroup label="Barista" id="edit-barista">
            <BottomSheetSelect
              id="edit-barista"
              label="Barista"
              placeholder="Pilih barista…"
              value={baristaId}
              options={baristas.map((b) => ({ value: b.id, label: b.nama }))}
              onChange={(val) => setBaristaId(val)}
            />
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)' }}>
          <FormGroup label="Grinder" id="edit-grinder">
            <BottomSheetSelect
              id="edit-grinder"
              label="Grinder"
              placeholder="Pilih grinder…"
              value={grinderId}
              options={[
                { value: '', label: 'Tanpa Grinder' },
                ...grinders.map((g) => ({ value: g.id, label: g.nama })),
              ]}
              onChange={(val) => setGrinderId(val)}
            />
          </FormGroup>

          <FormGroup label="Kategori Grind" id="edit-grind-size">
            <BottomSheetSelect
              id="edit-grind-size"
              label="Kategori Grind Size"
              placeholder="Pilih kategori…"
              value={grindSize}
              options={[
                { value: 'fine', label: 'Fine (Espresso)' },
                { value: 'medium-fine', label: 'Medium Fine' },
                { value: 'medium', label: 'Medium' },
                { value: 'coarse', label: 'Coarse' },
              ]}
              onChange={(val) => setGrindSize(val as GrindSize)}
            />
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)' }}>
          <FormGroup label="Dose (g)" id="edit-dose">
            <Input
              id="edit-dose"
              type="number"
              step="0.1"
              value={doseGram}
              onChange={(e) => setDoseGram(e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup label="Yield (g)" id="edit-yield">
            <Input
              id="edit-yield"
              type="number"
              step="0.1"
              value={yieldGram}
              onChange={(e) => setYieldGram(e.target.value)}
              required
            />
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)' }}>
          <FormGroup label="Waktu (detik)" id="edit-durasi">
            <Input
              id="edit-durasi"
              type="number"
              step="0.1"
              value={durasiDetik}
              onChange={(e) => setDurasiDetik(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Shot" id="edit-shot">
            <BottomSheetSelect
              id="edit-shot"
              label="Tipe Shot"
              placeholder="Pilih shot…"
              value={tipeShot}
              options={[
                { value: 'double', label: 'Double Shot' },
                { value: 'single', label: 'Single Shot' },
              ]}
              onChange={(val) => setTipeShot(val as JumlahShot)}
            />
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-2)' }}>
          <FormGroup label="Setting Dial" id="edit-dial" helperText="Angka / desimal">
            <Input
              id="edit-dial"
              type="number"
              step="any"
              inputMode="decimal"
              value={grindSetting}
              onChange={(e) => setGrindSetting(e.target.value)}
              placeholder="Misal: 2.6"
            />
          </FormGroup>

          <FormGroup label="Suhu (°C)" id="edit-suhu">
            <Input
              id="edit-suhu"
              type="number"
              step="0.5"
              value={suhu}
              onChange={(e) => setSuhu(e.target.value)}
              placeholder="93"
            />
          </FormGroup>
        </div>

        <FormGroup label="Target Rasa (Tasting Notes)" id="edit-rasa">
          <Input
            id="edit-rasa"
            value={rasa}
            onChange={(e) => setRasa(e.target.value)}
            placeholder="Karakter rasa…"
          />
        </FormGroup>

        <FormGroup label="Catatan Tambahan" id="edit-catatan">
          <Textarea
            id="edit-catatan"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Catatan ekstraksi…"
          />
        </FormGroup>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '4px 0' }}>
          <input
            type="checkbox"
            checked={acuan}
            onChange={(e) => setAcuan(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
          />
          <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>Tandai sebagai Shot Acuan</span>
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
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
