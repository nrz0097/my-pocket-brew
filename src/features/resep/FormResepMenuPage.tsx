import { useState, useEffect, type FormEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeftIcon, PlusIcon, TrashIcon, CaretUpIcon, CaretDownIcon } from '@phosphor-icons/react'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import { triggerHaptic } from '../../lib/haptic'
import { db } from '../../db/db'
import type { ResepMenu, BahanResep, SuhuSaji } from '../../db/types'
import styles from './FormResepMenuPage.module.css'

const KATEGORI_OPSI = ['Kopi', 'Non-Coffee', 'Tea', 'Signature', 'Mocktail', 'Pastry / Makanan']

export function FormResepMenuPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const dialog = useDialog()

  const existingResep = useLiveQuery(() => (id ? db.resepMenu.get(id) : undefined), [id])
  const allExistingKategori = useLiveQuery(async () => {
    const list = await db.resepMenu.toArray()
    return Array.from(new Set(list.map((r) => r.kategori))).filter(Boolean)
  })

  const [nama, setNama] = useState('')
  const [kategori, setKategori] = useState('Kopi')
  const [suhuSaji, setSuhuSaji] = useState<SuhuSaji>('dingin')
  const [gelasUkuran, setGelasUkuran] = useState('16 oz')
  const [urutan, setUrutan] = useState('')
  const [bahan, setBahan] = useState<BahanResep[]>([
    { nama: 'Espresso', takaran: '36 gr' },
    { nama: 'Susu Fresh Milk', takaran: '150 ml' },
    { nama: 'Es Batu', takaran: '150 gr' },
  ])
  const [langkahList, setLangkahList] = useState<string[]>([])
  const [catatan, setCatatan] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)

  const allKategori = Array.from(new Set([...KATEGORI_OPSI, ...(allExistingKategori || [])])).filter(Boolean)

  useEffect(() => {
    if (id && existingResep && !isInitialized) {
      setNama(existingResep.nama)
      setKategori(existingResep.kategori)
      setSuhuSaji(existingResep.suhuSaji)
      setGelasUkuran(existingResep.gelasUkuran || '')
      if (existingResep.bahan && existingResep.bahan.length > 0) {
        setBahan(existingResep.bahan)
      }
      if (existingResep.langkah && existingResep.langkah.length > 0) {
        setLangkahList(existingResep.langkah)
      } else {
        setLangkahList([])
      }
      setCatatan(existingResep.catatan || '')
      setUrutan(existingResep.urutan !== undefined && existingResep.urutan !== null ? String(existingResep.urutan) : '')
      setIsInitialized(true)
    }
  }, [id, existingResep, isInitialized])

  // BAHAN
  const handleTambahBahan = () => {
    setBahan([...bahan, { nama: '', takaran: '' }])
    triggerHaptic('light')
  }

  const handleHapusBahan = (index: number) => {
    if (bahan.length <= 1) {
      dialog.toast.warning('Minimal harus ada satu bahan resep.')
      return
    }
    setBahan(bahan.filter((_, idx) => idx !== index))
    triggerHaptic('medium')
  }

  const handleUpdateBahan = (index: number, field: 'nama' | 'takaran', val: string) => {
    const updated = [...bahan]
    updated[index] = { ...updated[index], [field]: val }
    setBahan(updated)
  }

  const handleGeserBahan = (index: number, arah: 'naik' | 'turun') => {
    const target = arah === 'naik' ? index - 1 : index + 1
    if (target < 0 || target >= bahan.length) return
    const clone = [...bahan]
    const temp = clone[index]
    clone[index] = clone[target]
    clone[target] = temp
    setBahan(clone)
    triggerHaptic('light')
  }

  // LANGKAH
  const handleTambahLangkah = () => {
    setLangkahList([...langkahList, ''])
    triggerHaptic('light')
  }

  const handleHapusLangkah = (index: number) => {
    setLangkahList(langkahList.filter((_, idx) => idx !== index))
    triggerHaptic('medium')
  }

  const handleUpdateLangkah = (index: number, val: string) => {
    const updated = [...langkahList]
    updated[index] = val
    setLangkahList(updated)
  }

  const handleGeserLangkah = (index: number, arah: 'naik' | 'turun') => {
    const target = arah === 'naik' ? index - 1 : index + 1
    if (target < 0 || target >= langkahList.length) return
    const clone = [...langkahList]
    const temp = clone[index]
    clone[index] = clone[target]
    clone[target] = temp
    setLangkahList(clone)
    triggerHaptic('light')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const trimmedNama = nama.trim()
    const trimmedKategori = kategori.trim()

    if (!trimmedNama) {
      await dialog.alert({
        title: 'Nama Menu Kosong',
        pesan: 'Masukkan nama menu minuman.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }

    if (!trimmedKategori) {
      await dialog.alert({
        title: 'Kategori Belum Diisi',
        pesan: 'Tentukan kategori menu (misal: Kopi, Non-Coffee, Tea, dll).',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }

    const validBahan = bahan
      .map((b) => ({ nama: b.nama.trim(), takaran: b.takaran.trim() }))
      .filter((b) => b.nama.length > 0)

    if (validBahan.length === 0) {
      await dialog.alert({
        title: 'Bahan Belum Lengkap',
        pesan: 'Minimal isi satu nama bahan beserta takarannya.',
        buttonText: 'Mengerti',
        varian: 'warning',
      })
      return
    }

    const validLangkah = langkahList
      .map((l) => l.trim())
      .filter(Boolean)

    const parsedUrutan = urutan.trim() ? parseInt(urutan.trim(), 10) : undefined

    setIsSubmitting(true)
    try {
      // Simpan kategori aktif ke session storage agar saat kembali halamannya tetap di kategori ini
      sessionStorage.setItem('gb-resep-active-category', trimmedKategori)

      if (id && existingResep) {
        await db.resepMenu.update(id, {
          nama: trimmedNama,
          kategori: trimmedKategori,
          suhuSaji,
          gelasUkuran: gelasUkuran.trim() || undefined,
          bahan: validBahan,
          langkah: validLangkah.length > 0 ? validLangkah : undefined,
          catatan: catatan.trim() || undefined,
          urutan: !isNaN(parsedUrutan as number) ? parsedUrutan : undefined,
        })
        triggerHaptic('success')
        dialog.toast.success(`Resep "${trimmedNama}" diperbarui`)
        navigate(`/resep/${id}`, { replace: true })
      } else {
        const newRecord: ResepMenu = {
          id: crypto.randomUUID(),
          nama: trimmedNama,
          kategori: trimmedKategori,
          suhuSaji,
          gelasUkuran: gelasUkuran.trim() || undefined,
          bahan: validBahan,
          langkah: validLangkah.length > 0 ? validLangkah : undefined,
          catatan: catatan.trim() || undefined,
          dibuatPada: Date.now(),
          urutan: !isNaN(parsedUrutan as number) ? parsedUrutan : undefined,
        }
        await db.resepMenu.add(newRecord)
        triggerHaptic('success')
        dialog.toast.success(`Resep "${trimmedNama}" ditambahkan`)
        navigate('/resep', { replace: true })
      }
    } catch (err) {
      dialog.toast.error('Gagal menyimpan resep menu.')
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isEdit = Boolean(id)

  return (
    <div className={styles.container}>
      {/* Header Top Bar */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to={isEdit ? `/resep/${id}` : '/resep'} className={styles.backBtn} aria-label="Kembali ke Resep">
            <ArrowLeftIcon size={20} weight="bold" />
          </Link>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{isEdit ? 'Ubah Resep' : 'Tambah Menu'}</h1>
            <p className={styles.subtitle}>
              {isEdit ? 'Perbarui takaran minuman' : 'Resep & takaran minuman bar'}
            </p>
          </div>
        </div>
      </header>

      <form noValidate onSubmit={handleSubmit} autoComplete="off" className={styles.form}>
        {/* Nama Menu */}
        <FormGroup label="Nama Menu Minuman *" id="resep-nama">
          <Input
            id="resep-nama"
            placeholder="Contoh: Iced Spanish Latte"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
            autoFocus={!isEdit}
          />
        </FormGroup>

        {/* Kategori */}
        <FormGroup label="Kategori Menu *" id="resep-kategori">
          <Input
            id="resep-kategori"
            placeholder="Ketik atau pilih kategori di bawah"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            required
          />
          <div className={styles.categoryChips}>
            {allKategori.map((kat) => (
              <button
                key={kat}
                type="button"
                className={`${styles.categoryChip} ${kategori.toLowerCase() === kat.toLowerCase() ? styles.categoryChipActive : ''}`}
                onClick={() => setKategori(kat)}
              >
                {kat}
              </button>
            ))}
          </div>
        </FormGroup>

        {/* Suhu Saji & Ukuran Gelas */}
        <div className={styles.rowGrid}>
          <FormGroup label="Suhu Saji" id="resep-suhu">
            <div className={styles.segmented}>
              <button
                type="button"
                className={`${styles.segmentBtn} ${suhuSaji === 'dingin' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSuhuSaji('dingin')}
              >
                Dingin
              </button>
              <button
                type="button"
                className={`${styles.segmentBtn} ${suhuSaji === 'panas' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSuhuSaji('panas')}
              >
                Panas
              </button>
              <button
                type="button"
                className={`${styles.segmentBtn} ${suhuSaji === 'keduanya' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSuhuSaji('keduanya')}
              >
                Semua
              </button>
            </div>
          </FormGroup>

          <FormGroup label="Ukuran Gelas" id="resep-gelas">
            <Input
              id="resep-gelas"
              placeholder="Contoh: 16 oz, 8 oz"
              value={gelasUkuran}
              onChange={(e) => setGelasUkuran(e.target.value)}
            />
          </FormGroup>
        </div>

        {/* Daftar Bahan & Takaran */}
        <div className={styles.sectionBox}>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Bahan & Takaran</h3>
              <p className={styles.sectionSubtitle}>{bahan.length} bahan terdaftar • Ubah urutan dengan panah</p>
            </div>
            <Button
              type="button"
              varian="secondary"
              ukuran="small"
              onClick={handleTambahBahan}
              title="Tambah Bahan"
            >
              <PlusIcon size={14} weight="bold" />
              <span>Tambah</span>
            </Button>
          </div>

          <div className={styles.bahanList}>
            {bahan.map((item, index) => (
              <div key={index} className={styles.bahanRow}>
                <span className={styles.rowNumber} title={`Bahan urutan ke-${index + 1}`}>
                  {index + 1}
                </span>
                <div className={styles.bahanNama}>
                  <Input
                    placeholder="Nama bahan (e.g. Espresso)"
                    value={item.nama}
                    onChange={(e) => handleUpdateBahan(index, 'nama', e.target.value)}
                    required
                  />
                </div>
                <div className={styles.bahanTakaran}>
                  <Input
                    placeholder="Takaran (e.g. 36 gr)"
                    value={item.takaran}
                    onChange={(e) => handleUpdateBahan(index, 'takaran', e.target.value)}
                  />
                </div>
                <div className={styles.rowActions}>
                  <button
                    type="button"
                    className={styles.reorderBtn}
                    onClick={() => handleGeserBahan(index, 'naik')}
                    disabled={index === 0}
                    aria-label={`Pindahkan ${item.nama || 'bahan'} ke atas`}
                    title="Geser ke atas"
                  >
                    <CaretUpIcon size={16} weight="bold" />
                  </button>
                  <button
                    type="button"
                    className={styles.reorderBtn}
                    onClick={() => handleGeserBahan(index, 'turun')}
                    disabled={index === bahan.length - 1}
                    aria-label={`Pindahkan ${item.nama || 'bahan'} ke bawah`}
                    title="Geser ke bawah"
                  >
                    <CaretDownIcon size={16} weight="bold" />
                  </button>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => handleHapusBahan(index)}
                    aria-label={`Hapus bahan ${item.nama || index + 1}`}
                    title="Hapus bahan"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Langkah Pembuatan */}
        <div className={styles.sectionBox}>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Langkah Pembuatan (Opsional)</h3>
              <p className={styles.sectionSubtitle}>{langkahList.length} tahapan pembuatan SOP • Ubah urutan dengan panah</p>
            </div>
            <Button
              type="button"
              varian="secondary"
              ukuran="small"
              onClick={handleTambahLangkah}
              title="Tambah Langkah"
            >
              <PlusIcon size={14} weight="bold" />
              <span>Tambah</span>
            </Button>
          </div>

          <div className={styles.bahanList}>
            {langkahList.length === 0 ? (
              <p className={styles.emptyText}>Belum ada langkah instruksi. Ketuk "+ Tambah" untuk menambahkan tahapan SOP pembuatan.</p>
            ) : (
              langkahList.map((step, index) => (
                <div key={index} className={styles.stepRow}>
                  <span className={styles.rowNumber} title={`Langkah ${index + 1}`}>
                    {index + 1}
                  </span>
                  <div className={styles.stepInput}>
                    <Input
                      placeholder={`Langkah ${index + 1} (e.g. Masukkan es batu ke dalam gelas...)`}
                      value={step}
                      onChange={(e) => handleUpdateLangkah(index, e.target.value)}
                    />
                  </div>
                  <div className={styles.stepActions}>
                    <button
                      type="button"
                      className={styles.reorderBtn}
                      onClick={() => handleGeserLangkah(index, 'naik')}
                      disabled={index === 0}
                      aria-label={`Pindahkan langkah ${index + 1} ke atas`}
                      title="Geser ke atas"
                    >
                      <CaretUpIcon size={16} weight="bold" />
                    </button>
                    <button
                      type="button"
                      className={styles.reorderBtn}
                      onClick={() => handleGeserLangkah(index, 'turun')}
                      disabled={index === langkahList.length - 1}
                      aria-label={`Pindahkan langkah ${index + 1} ke bawah`}
                      title="Geser ke bawah"
                    >
                      <CaretDownIcon size={16} weight="bold" />
                    </button>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => handleHapusLangkah(index)}
                      aria-label={`Hapus langkah ${index + 1}`}
                      title="Hapus langkah"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Urutan Tampil di Menu Bar */}
        <FormGroup
          label="Nomor Urut Menu (Opsional)"
          id="resep-urutan"
          helperText="Angka kecil akan tampil lebih awal di halaman Resep Bar (misal: 1, 2, 3)"
        >
          <Input
            id="resep-urutan"
            type="number"
            placeholder="Contoh: 1 (Kosongkan jika ingin urutan alfabet A-Z otomatis)"
            value={urutan}
            onChange={(e) => setUrutan(e.target.value)}
          />
        </FormGroup>

        {/* Catatan Tambahan */}
        <FormGroup label="Catatan Barista (Opsional)" id="resep-catatan">
          <Textarea
            id="resep-catatan"
            placeholder="Contoh: Aduk perlahan sebelum disajikan ke pelanggan..."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            style={{ minHeight: 70 }}
          />
        </FormGroup>

        {/* Action Buttons */}
        <div className={styles.actions}>
          <Button
            type="button"
            varian="secondary"
            onClick={() => navigate(isEdit ? `/resep/${id}` : '/resep')}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button type="submit" varian="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Simpan…' : 'Simpan'}
          </Button>
        </div>
      </form>
    </div>
  )
}

