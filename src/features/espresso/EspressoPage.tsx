import { useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { Ekstraksi, GrindSize, JumlahShot } from '../../db/types'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useDialog } from '../../components/dialog'
import { pangkasRiwayatMaksimal7 } from '../../lib/riwayatStorage'
import {
  bacaBaristaAktifId,
  bacaMesinAktifId,
  bacaGrinderAktifId,
  bacaBeansAktifId,
} from '../../lib/masterAktif'
import { triggerHaptic } from '../../lib/haptic'
import { Timer } from './Timer'
import styles from './EspressoPage.module.css'

function hitungUmurBeans(tanggalRoast?: string, tanggalBeli?: string): string | null {
  if (tanggalRoast) {
    const roastParts = tanggalRoast.split('-').map(Number)
    if (roastParts.length === 3) {
      const roastDate = new Date(roastParts[0], roastParts[1] - 1, roastParts[2])
      const today = new Date()
      const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const diffDays = Math.floor((todayZero.getTime() - roastDate.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays < 0) return 'Roast baru'
      return `${diffDays} hari sejak roast`
    }
  }
  if (tanggalBeli) {
    const beliParts = tanggalBeli.split('-').map(Number)
    if (beliParts.length === 3) {
      const beliDate = new Date(beliParts[0], beliParts[1] - 1, beliParts[2])
      const today = new Date()
      const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const diffDays = Math.floor((todayZero.getTime() - beliDate.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays < 0) return 'Beli baru'
      return `${diffDays} hari sejak beli`
    }
  }
  return null
}

function readInitialDraftShot(): Partial<Ekstraksi> | null {
  const draftJson = sessionStorage.getItem('gb-draft-shot')
  if (!draftJson) return null
  try {
    sessionStorage.removeItem('gb-draft-shot')
    return JSON.parse(draftJson)
  } catch {
    return null
  }
}

export function EspressoPage() {
  const navigate = useNavigate()
  const dialog = useDialog()
  const [initialDraft] = useState(readInitialDraftShot)

  // Master data queries
  const beansList = useLiveQuery(() => db.beans.toArray())
  const mesins = useLiveQuery(() => db.mesin.toArray())
  const grinders = useLiveQuery(() => db.grinder.filter((g) => !g.arsip).toArray())
  const baristas = useLiveQuery(() => db.barista.toArray())

  const activeBaristaId = bacaBaristaAktifId()
  const activeMesinId = bacaMesinAktifId()
  const activeGrinderId = bacaGrinderAktifId()
  const activeBeansId = bacaBeansAktifId()

  // Form states initialized with draft or active if present
  const [beansId, setBeansId] = useState<string>(
    () => initialDraft?.beansId || activeBeansId || '',
  )
  const [baristaId, setBaristaId] = useState<string>(
    () => initialDraft?.baristaId || activeBaristaId || '',
  )
  const [mesinId, setMesinId] = useState<string>(
    () => initialDraft?.mesinId || activeMesinId || '',
  )
  const [grinderId, setGrinderId] = useState<string>(
    () => initialDraft?.grinderId || activeGrinderId || '',
  )
  const [grindSize, setGrindSize] = useState<GrindSize>(() => initialDraft?.grindSize || 'fine')
  const [grindSetting, setGrindSetting] = useState<string>(() => initialDraft?.grindSetting || '')
  const [doseGram, setDoseGram] = useState<string>(
    () => (initialDraft?.doseGram ? String(initialDraft.doseGram) : '18.0'),
  )
  const [yieldGram, setYieldGram] = useState<string>(
    () => (initialDraft?.yieldGram ? String(initialDraft.yieldGram) : '36.0'),
  )
  const [shot, setShot] = useState<JumlahShot>(() => initialDraft?.shot || 'double')
  const [suhu, setSuhu] = useState<string>(() => (initialDraft?.suhu ? String(initialDraft.suhu) : '93'))
  const [durasiDetik, setDurasiDetik] = useState<number>(() => initialDraft?.durasiDetik || 0)
  const [rasa, setRasa] = useState<string>(() => initialDraft?.rasa || '')
  const [catatan, setCatatan] = useState<string>(() => initialDraft?.catatan || '')
  const [acuan, setAcuan] = useState<boolean>(false)

  // Auto-select defaults when master data loads
  const effectiveBeansId =
    beansId ||
    (activeBeansId && beansList?.some((b) => b.id === activeBeansId) ? activeBeansId : '') ||
    beansList?.[0]?.id ||
    ''
  const selectedBeans = beansList?.find((b) => b.id === effectiveBeansId)

  const effectiveMesinId =
    mesinId ||
    (activeMesinId && mesins?.some((m) => m.id === activeMesinId) ? activeMesinId : '') ||
    mesins?.[0]?.id ||
    ''

  const effectiveBaristaId =
    baristaId ||
    (activeBaristaId && baristas?.some((b) => b.id === activeBaristaId) ? activeBaristaId : '') ||
    baristas?.[0]?.id ||
    ''

  const effectiveGrinderId =
    grinderId ||
    (activeGrinderId && grinders?.some((g) => g.id === activeGrinderId) ? activeGrinderId : '') ||
    ''

  const handleMesinChange = (id: string) => {
    setMesinId(id)
    const m = mesins?.find((item) => item.id === id)
    if (m?.suhuDefault) {
      setSuhu(String(m.suhuDefault))
    }
  }

  // Live ratio calculation
  const dVal = parseFloat(doseGram) || 0
  const yVal = parseFloat(yieldGram) || 0
  const rasio = dVal > 0 && yVal > 0 ? (yVal / dVal).toFixed(1) : '-'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!effectiveBeansId) {
      await dialog.alert({
        title: 'Biji Kopi Belum Dipilih',
        pesan: 'Pilih biji kopi (beans) terlebih dahulu.',
        varian: 'warning',
      })
      return
    }
    if (!effectiveMesinId) {
      await dialog.alert({
        title: 'Mesin Belum Dipilih',
        pesan: 'Pilih mesin espresso terlebih dahulu.',
        varian: 'warning',
      })
      return
    }
    if (!effectiveBaristaId) {
      await dialog.alert({
        title: 'Barista Belum Dipilih',
        pesan: 'Pilih barista terlebih dahulu.',
        varian: 'warning',
      })
      return
    }
    if (dVal <= 0 || yVal <= 0) {
      await dialog.alert({
        title: 'Dose & Yield Tidak Valid',
        pesan: 'Dose dan Yield harus berupa angka lebih dari 0.',
        varian: 'warning',
      })
      return
    }

    const newId = crypto.randomUUID()
    const payload: Ekstraksi = {
      id: newId,
      beansId: effectiveBeansId,
      mesinId: effectiveMesinId,
      baristaId: effectiveBaristaId,
      grinderId: effectiveGrinderId || undefined,
      grindSize,
      grindSetting: grindSetting.trim() || undefined,
      doseGram: dVal,
      yieldGram: yVal,
      shot,
      suhu: parseFloat(suhu) || undefined,
      durasiDetik: durasiDetik || 0,
      rasa: rasa.trim() || undefined,
      catatan: catatan.trim() || undefined,
      acuan,
      waktu: Date.now(),
    }

    if (acuan) {
      const existingAcuan = await db.ekstraksi
        .filter((ex) => ex.beansId === effectiveBeansId && Boolean(ex.acuan))
        .toArray()
      for (const item of existingAcuan) {
        await db.ekstraksi.update(item.id, { acuan: false })
      }
    }

    await db.ekstraksi.add(payload)
    await pangkasRiwayatMaksimal7()
    triggerHaptic('success')
    dialog.toast.success('Shot kalibrasi berhasil disimpan!')
    setDurasiDetik(0)
    setAcuan(false)

    // Beralih langsung ke halaman detail shot yang baru dibuat (replace agar alur kembali tidak ke form input)
    navigate(`/dial-in/riwayat/${newId}`, { replace: true })
  }

  return (
    <div className={styles.container}>
      {/* Header: Back button on left, Title & Subtitle */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link
            to="/dial-in"
            className={styles.backBtn}
            title="Kembali ke Daftar Kalibrasi"
            aria-label="Kembali ke Daftar Kalibrasi"
          >
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <div className={styles.headerText}>
            <h1 className={styles.title}>Dial-in Espresso</h1>
            <p className={styles.subtitle}>Kalibrasi ekstraksi & rasio shot</p>
          </div>
        </div>
      </header>

      {/* 3. Form Layout */}
      <form noValidate onSubmit={handleSubmit} className={styles.formContainer} autoComplete="off">
        {/* Stopwatch Timer Section */}
        <Timer
          durasiSaatIni={durasiDetik}
          onDurasiSelesai={(detik) => setDurasiDetik(detik)}
        />

        {/* Input Parameters Card */}
        <div className={styles.formCard}>
          {/* Beans selector */}
          <FormGroup
            label="Biji Kopi (Beans)"
            id="shot-beans"
            helperText={
              hitungUmurBeans(selectedBeans?.tanggalRoast, selectedBeans?.tanggalBeli)
                ? `${selectedBeans?.roastery} • ${hitungUmurBeans(selectedBeans?.tanggalRoast, selectedBeans?.tanggalBeli)}`
                : selectedBeans?.roastery
            }
          >
            <BottomSheetSelect
              id="shot-beans"
              label="Biji Kopi (Beans)"
              placeholder="Pilih biji kopi…"
              value={effectiveBeansId}
              options={
                beansList && beansList.length > 0
                  ? beansList.map((b) => ({
                      value: b.id,
                      label: b.nama,
                      sublabel: `${b.roastery} (${b.roastLevel || 'Roast'})`,
                      badge:
                        b.id === activeBeansId
                          ? 'Aktif'
                          : b.status === 'habis'
                          ? 'Habis'
                          : undefined,
                    }))
                  : [{ value: '', label: 'Belum ada beans (tambah di tab Other)' }]
              }
              onChange={(val) => setBeansId(val)}
            />
          </FormGroup>

          {/* Mesin & Barista in 2 columns */}
          <div className={styles.twoCol}>
            <FormGroup label="Mesin Espresso" id="shot-mesin">
              <BottomSheetSelect
                id="shot-mesin"
                label="Mesin Espresso"
                placeholder="Pilih mesin…"
                value={effectiveMesinId}
                options={
                  mesins && mesins.length > 0
                    ? mesins.map((m) => ({
                        value: m.id,
                        label: m.nama,
                        badge: m.id === activeMesinId ? 'Aktif' : undefined,
                      }))
                    : [{ value: '', label: 'Belum ada mesin' }]
                }
                onChange={(val) => handleMesinChange(val)}
              />
            </FormGroup>

            <FormGroup label="Barista" id="shot-barista">
              <BottomSheetSelect
                id="shot-barista"
                label="Barista"
                placeholder="Pilih barista…"
                value={effectiveBaristaId}
                options={
                  baristas && baristas.length > 0
                    ? baristas.map((b) => ({
                        value: b.id,
                        label: b.nama,
                        badge: b.id === activeBaristaId ? 'Aktif' : undefined,
                      }))
                    : [{ value: '', label: 'Belum ada barista' }]
                }
                onChange={(val) => setBaristaId(val)}
              />
            </FormGroup>
          </div>

          {/* Grinder & Dialing */}
          <div className={styles.twoCol}>
            <FormGroup label="Grinder" id="shot-grinder">
              <BottomSheetSelect
                id="shot-grinder"
                label="Grinder"
                placeholder="Pilih grinder…"
                value={effectiveGrinderId}
                options={[
                  { value: '', label: 'Tanpa Grinder / Lewati' },
                  ...(grinders || []).map((g) => ({
                    value: g.id,
                    label: g.nama,
                    badge: g.id === activeGrinderId ? 'Aktif' : undefined,
                  })),
                ]}
                onChange={(val) => setGrinderId(val)}
              />
            </FormGroup>

            <FormGroup label="Setting Dial" id="shot-grind-setting" helperText="Angka / desimal">
              <Input
                id="shot-grind-setting"
                type="number"
                step="any"
                inputMode="decimal"
                value={grindSetting}
                onChange={(e) => setGrindSetting(e.target.value)}
                placeholder="Misal: 2.6"
              />
            </FormGroup>
          </div>

          {/* Grind Size Category & Suhu */}
          <div className={styles.twoCol}>
            <FormGroup label="Grind Size Kategori" id="shot-grind-size">
              <BottomSheetSelect
                id="shot-grind-size"
                label="Grind Size Kategori"
                placeholder="Pilih grind size…"
                value={grindSize}
                options={[
                  { value: 'fine', label: 'Fine', sublabel: 'Espresso / Tubruk halus' },
                  { value: 'medium-fine', label: 'Medium Fine', sublabel: 'Moka Pot / AeroPress' },
                  { value: 'medium', label: 'Medium', sublabel: 'Pour Over / V60' },
                  { value: 'coarse', label: 'Coarse', sublabel: 'French Press / Cold Brew' },
                ]}
                onChange={(val) => setGrindSize(val as GrindSize)}
              />
            </FormGroup>

            <FormGroup label="Suhu Air (°C)" id="shot-suhu">
              <Input
                id="shot-suhu"
                type="number"
                step="0.5"
                value={suhu}
                onChange={(e) => setSuhu(e.target.value)}
                placeholder="93"
              />
            </FormGroup>
          </div>

          {/* Dose & Yield */}
          <div className={styles.twoCol}>
            <FormGroup label="Dose Kopi (g)" id="shot-dose">
              <Input
                id="shot-dose"
                type="number"
                step="0.1"
                value={doseGram}
                onChange={(e) => setDoseGram(e.target.value)}
                placeholder="18.0"
              />
            </FormGroup>

            <FormGroup label="Yield Hasil (g)" id="shot-yield">
              <Input
                id="shot-yield"
                type="number"
                step="0.1"
                value={yieldGram}
                onChange={(e) => setYieldGram(e.target.value)}
                placeholder="36.0"
              />
            </FormGroup>
          </div>

          {/* Live Ratio Banner */}
          <div className={styles.ratioBanner}>
            <span className={styles.ratioLabel}>Rasio Ekstraksi (Yield ÷ Dose)</span>
            <span className={styles.ratioValue}>1 : {rasio}</span>
          </div>

          {/* Jumlah Shot & Waktu Ekstraksi */}
          <div className={styles.twoCol}>
            <FormGroup label="Jumlah Shot" id="shot-tipe">
              <BottomSheetSelect
                id="shot-tipe"
                label="Jumlah Shot"
                placeholder="Pilih tipe shot…"
                value={shot}
                options={[
                  { value: 'double', label: 'Double Shot', sublabel: 'Rasio standar (1:2)' },
                  { value: 'single', label: 'Single Shot', sublabel: 'Single basket' },
                ]}
                onChange={(val) => setShot(val as JumlahShot)}
              />
            </FormGroup>

            <FormGroup label="Waktu (detik)" id="shot-durasi">
              <Input
                id="shot-durasi"
                type="number"
                step="0.1"
                value={durasiDetik || ''}
                onChange={(e) => setDurasiDetik(parseFloat(e.target.value) || 0)}
                placeholder="Misal: 27.5"
              />
            </FormGroup>
          </div>

          {/* Tasting notes & Catatan */}
          <FormGroup label="Rasa Hasil (Tasting Notes)" id="shot-rasa">
            <Input
              id="shot-rasa"
              value={rasa}
              onChange={(e) => setRasa(e.target.value)}
              placeholder="Contoh: Sweet chocolate, mild orange acidity, round body"
            />
          </FormGroup>

          <FormGroup label="Catatan Tambahan" id="shot-catatan">
            <Textarea
              id="shot-catatan"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Kurangi tamping pressure sedikit, rasa sudah balance"
            />
          </FormGroup>

          {/* Acuan Checkbox */}
          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={acuan}
              onChange={(e) => setAcuan(e.target.checked)}
              className={styles.checkboxInput}
            />
            <span className={styles.checkboxLabel}>
              Tandai sebagai Shot Acuan untuk beans ini
            </span>
          </label>

          <Button type="submit" varian="primary" style={{ minHeight: 52 }}>
            Simpan Shot Kalibrasi
          </Button>
        </div>
      </form>
    </div>
  )
}
