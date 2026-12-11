import { useState, type FormEvent } from 'react'
import { PlusIcon, TrashIcon, CaretUpIcon, CaretDownIcon } from '@phosphor-icons/react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import { triggerHaptic } from '../../lib/haptic'
import { db } from '../../db/db'
import type { ResepMenu, BahanResep, SuhuSaji } from '../../db/types'
import styles from './ResepMenuModal.module.css'

interface ResepMenuModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: ResepMenu | null
  kategoriList?: string[]
}

const KATEGORI_OPSI = ['Kopi', 'Non-Coffee', 'Tea', 'Signature', 'Mocktail', 'Pastry / Makanan']

export function ResepMenuModal({
  isOpen,
  onClose,
  itemToEdit,
  kategoriList = [],
}: ResepMenuModalProps) {
  const dialog = useDialog()

  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [kategori, setKategori] = useState(itemToEdit?.kategori ?? 'Kopi')
  const [suhuSaji, setSuhuSaji] = useState<SuhuSaji>(itemToEdit?.suhuSaji ?? 'dingin')
  const [gelasUkuran, setGelasUkuran] = useState(itemToEdit?.gelasUkuran ?? '16 oz')
  const [bahan, setBahan] = useState<BahanResep[]>(
    itemToEdit?.bahan && itemToEdit.bahan.length > 0
      ? itemToEdit.bahan
      : [
          { nama: 'Espresso', takaran: '36 gr' },
          { nama: 'Susu Fresh Milk', takaran: '150 ml' },
          { nama: 'Es Batu', takaran: '150 gr' },
        ],
  )
  const [langkahText, setLangkahText] = useState(
    itemToEdit?.langkah ? itemToEdit.langkah.join('\n') : '',
  )
  const [catatan, setCatatan] = useState(itemToEdit?.catatan ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Gabungan pilihan kategori
  const allKategori = Array.from(new Set([...KATEGORI_OPSI, ...kategoriList])).filter(Boolean)

  const handleTambahBahan = () => {
    setBahan([...bahan, { nama: '', takaran: '' }])
  }

  const handleHapusBahan = (index: number) => {
    if (bahan.length <= 1) {
      dialog.toast.warning('Minimal harus ada satu bahan resep.')
      return
    }
    setBahan(bahan.filter((_, idx) => idx !== index))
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const trimmedNama = nama.trim()
    const trimmedKategori = kategori.trim()

    if (!trimmedNama) {
      await dialog.alert({
        title: 'Nama Menu Kosong',
        pesan: 'Masukkan nama menu minuman.',
        varian: 'warning',
      })
      return
    }

    if (!trimmedKategori) {
      await dialog.alert({
        title: 'Kategori Belum Diisi',
        pesan: 'Tentukan kategori menu (misal: Kopi, Non-Coffee, Tea, dll).',
        varian: 'warning',
      })
      return
    }

    // Filter bahan yang memiliki nama
    const validBahan = bahan
      .map((b) => ({ nama: b.nama.trim(), takaran: b.takaran.trim() }))
      .filter((b) => b.nama.length > 0)

    if (validBahan.length === 0) {
      await dialog.alert({
        title: 'Bahan Belum Lengkap',
        pesan: 'Minimal isi satu nama bahan beserta takarannya.',
        varian: 'warning',
      })
      return
    }

    const langkah = langkahText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    setIsSubmitting(true)
    try {
      if (itemToEdit) {
        await db.resepMenu.update(itemToEdit.id, {
          nama: trimmedNama,
          kategori: trimmedKategori,
          suhuSaji,
          gelasUkuran: gelasUkuran.trim() || undefined,
          bahan: validBahan,
          langkah: langkah.length > 0 ? langkah : undefined,
          catatan: catatan.trim() || undefined,
        })
        dialog.toast.success(`Resep "${trimmedNama}" diperbarui`)
      } else {
        const newRecord: ResepMenu = {
          id: crypto.randomUUID(),
          nama: trimmedNama,
          kategori: trimmedKategori,
          suhuSaji,
          gelasUkuran: gelasUkuran.trim() || undefined,
          bahan: validBahan,
          langkah: langkah.length > 0 ? langkah : undefined,
          catatan: catatan.trim() || undefined,
          dibuatPada: Date.now(),
        }
        await db.resepMenu.add(newRecord)
        triggerHaptic('success')
        dialog.toast.success(`Resep "${trimmedNama}" ditambahkan`)
      }
      triggerHaptic('success')
      onClose()
    } catch (err: unknown) {
      console.error(err)
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan resep'
      dialog.toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Edit Resep' : 'Resep Baru'}
    >
      <form noValidate onSubmit={handleSubmit} className={styles.form} autoComplete="off">
        {/* Nama Menu */}
        <FormGroup label="Nama Menu *" id="resep-nama">
          <Input
            id="resep-nama"
            placeholder="Contoh: Iced Caramel Macchiato"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
            autoFocus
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
        <div>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Bahan & Takaran</h3>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              {bahan.length} Bahan
            </span>
          </div>

          <div className={styles.bahanList}>
            {bahan.map((item, index) => (
              <div key={index} className={styles.bahanRow}>
                <span className={styles.rowNumber} title={`Bahan ${index + 1}`}>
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
                    title="Hapus bahan"
                    aria-label="Hapus bahan"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.addBtnRow}>
            <Button
              type="button"
              varian="secondary"
              ukuran="small"
              onClick={handleTambahBahan}
            >
              <PlusIcon size={14} weight="bold" />
              <span>Bahan</span>
            </Button>
          </div>
        </div>

        {/* Urutan Seduh / Langkah */}
        <FormGroup
          label="Cara Pembuatan (Opsional)"
          id="resep-langkah"
          helperText="Tulis 1 langkah per baris (tekan Enter untuk langkah berikutnya)"
        >
          <Textarea
            id="resep-langkah"
            placeholder="1. Masukkan sirup ke gelas&#10;2. Tambahkan es batu&#10;3. Tuang susu lalu float espresso"
            rows={4}
            value={langkahText}
            onChange={(e) => setLangkahText(e.target.value)}
          />
        </FormGroup>

        {/* Catatan Bar */}
        <FormGroup label="Catatan Bar (Opsional)" id="resep-catatan">
          <Textarea
            id="resep-catatan"
            placeholder="Tips garnish, panduan layer, atau opsi alergen..."
            rows={2}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
          />
        </FormGroup>

        {/* Footer Actions */}
        <div className={styles.modalFooter}>
          <Button type="button" varian="secondary" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" varian="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Simpan…' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
