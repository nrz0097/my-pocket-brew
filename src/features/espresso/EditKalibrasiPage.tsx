import { useState, useEffect, type FormEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { GrindSize, JumlahShot } from '../../db/types'
import styles from './EditKalibrasiPage.module.css'

export function EditKalibrasiPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const shot = useLiveQuery(() => (id ? db.ekstraksi.get(id) : undefined), [id])
  const beansList = useLiveQuery(() => db.beans.toArray())
  const mesins = useLiveQuery(() => db.mesin.filter((m) => !m.arsip).toArray())
  const grinders = useLiveQuery(() => db.grinder.filter((g) => !g.arsip).toArray())
  const baristas = useLiveQuery(() => db.barista.toArray())

  const [beansId, setBeansId] = useState('')
  const [mesinId, setMesinId] = useState('')
  const [grinderId, setGrinderId] = useState('')
  const [baristaId, setBaristaId] = useState('')
  const [doseGram, setDoseGram] = useState('18')
  const [yieldGram, setYieldGram] = useState('36')
  const [tipeShot, setTipeShot] = useState<JumlahShot>('double')
  const [grindSize, setGrindSize] = useState<GrindSize>('fine')
  const [grindSetting, setGrindSetting] = useState('')
  const [durasiDetik, setDurasiDetik] = useState('28')
  const [suhu, setSuhu] = useState('')
  const [rasa, setRasa] = useState('')
  const [catatan, setCatatan] = useState('')
  const [acuan, setAcuan] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    if (shot && !isInitialized) {
      setBeansId(shot.beansId)
      setMesinId(shot.mesinId)
      setGrinderId(shot.grinderId || '')
      setBaristaId(shot.baristaId)
      setDoseGram(String(shot.doseGram))
      setYieldGram(String(shot.yieldGram))
      setTipeShot(shot.shot)
      setGrindSize(shot.grindSize)
      setGrindSetting(shot.grindSetting || '')
      setDurasiDetik(String(shot.durasiDetik))
      setSuhu(shot.suhu ? String(shot.suhu) : '')
      setRasa(shot.rasa || '')
      setCatatan(shot.catatan || '')
      setAcuan(Boolean(shot.acuan))
      setIsInitialized(true)
    }
  }, [shot, isInitialized])

  if (shot === undefined) {
    return null
  }

  if (shot === null) {
    return (
      <div className={styles.container}>
        <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
            Data kalibrasi tidak ditemukan.
          </p>
          <Link to="/dial-in">
            <Button varian="secondary">Kembali</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!beansId) {
      await dialog.alert({
        title: 'Biji Kopi Kosong',
        pesan: 'Pilih biji kopi (beans) terlebih dahulu.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }
    if (!mesinId) {
      await dialog.alert({
        title: 'Mesin Espresso Kosong',
        pesan: 'Pilih mesin espresso terlebih dahulu.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }
    if (!baristaId) {
      await dialog.alert({
        title: 'Barista Kosong',
        pesan: 'Pilih barista yang bertugas terlebih dahulu.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }

    const dVal = parseFloat(doseGram) || 0
    const yVal = parseFloat(yieldGram) || 0

    if (dVal <= 0 || yVal <= 0) {
      await dialog.alert({
        title: 'Input Tidak Valid',
        pesan: 'Dose dan Yield harus berupa angka lebih dari 0.',
        buttonText: 'Mengerti',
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
    navigate(`/dial-in/${shot.id}`, { replace: true })
  }

  return (
    <div className={styles.container}>
      {/* Header Top Bar */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to={`/dial-in/${shot.id}`} className={styles.backBtn} aria-label="Kembali ke Detail">
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <div className={styles.headerText}>
            <h1 className={styles.title}>Ubah Kalibrasi</h1>
            <p className={styles.subtitle}>Parameter ekstraksi espresso</p>
          </div>
        </div>
      </header>

      <form noValidate onSubmit={handleSubmit} autoComplete="off" className={styles.form}>
        <FormGroup label="Biji Kopi (Beans)" id="edit-beans">
          <BottomSheetSelect
            id="edit-beans"
            label="Biji Kopi (Beans)"
            placeholder="Pilih beans…"
            value={beansId}
            options={(beansList || []).map((b) => ({
              value: b.id,
              label: b.nama,
              sublabel: b.roastery,
            }))}
            onChange={(val) => setBeansId(val)}
          />
        </FormGroup>

        <div className={styles.grid2}>
          <FormGroup label="Mesin" id="edit-mesin">
            <BottomSheetSelect
              id="edit-mesin"
              label="Mesin Espresso"
              placeholder="Pilih mesin…"
              value={mesinId}
              options={(mesins || []).map((m) => ({
                value: m.id,
                label: m.nama,
              }))}
              onChange={(val) => setMesinId(val)}
            />
          </FormGroup>

          <FormGroup label="Grinder" id="edit-grinder">
            <BottomSheetSelect
              id="edit-grinder"
              label="Grinder"
              placeholder="Pilih grinder…"
              value={grinderId}
              options={[
                { value: '', label: 'Tanpa Grinder / Lewati' },
                ...(grinders || []).map((g) => ({
                  value: g.id,
                  label: g.nama,
                })),
              ]}
              onChange={(val) => setGrinderId(val)}
            />
          </FormGroup>
        </div>

        <div className={styles.grid2}>
          <FormGroup label="Barista" id="edit-barista">
            <BottomSheetSelect
              id="edit-barista"
              label="Barista"
              placeholder="Pilih barista…"
              value={baristaId}
              options={(baristas || []).map((b) => ({
                value: b.id,
                label: b.nama,
              }))}
              onChange={(val) => setBaristaId(val)}
            />
          </FormGroup>

          <FormGroup label="Tipe Shot" id="edit-tipe-shot">
            <BottomSheetSelect
              id="edit-tipe-shot"
              label="Tipe Shot"
              placeholder="Pilih tipe shot…"
              value={tipeShot}
              options={[
                { value: 'single', label: 'Single Shot' },
                { value: 'double', label: 'Double Shot' },
                { value: 'triple', label: 'Triple Shot' },
              ]}
              onChange={(val) => setTipeShot(val as JumlahShot)}
            />
          </FormGroup>
        </div>

        <div className={styles.grid2}>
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

        <div className={styles.grid2}>
          <FormGroup label="Setting Dialing" id="edit-setting-dial" helperText="Angka / desimal">
            <Input
              id="edit-setting-dial"
              type="number"
              step="any"
              inputMode="decimal"
              placeholder="2.6"
              value={grindSetting}
              onChange={(e) => setGrindSetting(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Grind Size" id="edit-grind-size">
            <BottomSheetSelect
              id="edit-grind-size"
              label="Grind Size"
              placeholder="Pilih level gilingan…"
              value={grindSize}
              options={[
                { value: 'fine', label: 'Fine', sublabel: 'Standar espresso klasik' },
                { value: 'medium-fine', label: 'Medium Fine', sublabel: 'Turbo shot / fast flow' },
                { value: 'medium', label: 'Medium', sublabel: 'Filter / Pour over' },
                { value: 'coarse', label: 'Coarse', sublabel: 'Kasar / Cold brew' },
              ]}
              onChange={(val) => setGrindSize(val as GrindSize)}
            />
          </FormGroup>
        </div>

        <div className={styles.grid2}>
          <FormGroup label="Waktu (Detik)" id="edit-waktu">
            <Input
              id="edit-waktu"
              type="number"
              step="0.5"
              value={durasiDetik}
              onChange={(e) => setDurasiDetik(e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup label="Suhu (°C)" id="edit-suhu">
            <Input
              id="edit-suhu"
              type="number"
              step="0.5"
              placeholder="93"
              value={suhu}
              onChange={(e) => setSuhu(e.target.value)}
            />
          </FormGroup>
        </div>

        <FormGroup label="Rasa / Tasting Notes" id="edit-rasa">
          <Input
            id="edit-rasa"
            placeholder="Contoh: Sweet chocolate, bright citrus acidity"
            value={rasa}
            onChange={(e) => setRasa(e.target.value)}
          />
        </FormGroup>

        <FormGroup label="Catatan Tambahan" id="edit-catatan">
          <Textarea
            id="edit-catatan"
            placeholder="Catatan channel, flow rate, puck prep, dll."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            style={{ minHeight: 70 }}
          />
        </FormGroup>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={acuan}
            onChange={(e) => setAcuan(e.target.checked)}
            className={styles.checkboxInput}
          />
          <span className={styles.checkboxText}>
            Tandai sebagai <strong>Shot Acuan</strong> (Golden Recipe) untuk beans ini
          </span>
        </label>

        <div className={styles.actions}>
          <Button
            type="button"
            varian="secondary"
            onClick={() => navigate(`/dial-in/${shot.id}`)}
          >
            Batal
          </Button>
          <Button type="submit" varian="primary">
            Simpan
          </Button>
        </div>
      </form>
    </div>
  )
}
