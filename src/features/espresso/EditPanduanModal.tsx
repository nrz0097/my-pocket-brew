import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input, Textarea } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import {
  bacaPanduanEkstraksi,
  simpanPanduanEkstraksi,
  resetPanduanEkstraksi,
  type PanduanEkstraksiData,
} from '../../lib/panduanEkstraksi'
import styles from './EditPanduanModal.module.css'

interface EditPanduanModalProps {
  isOpen: boolean
  onClose: () => void
  onSaved?: (data: PanduanEkstraksiData) => void
}

export function EditPanduanModal({ isOpen, onClose, onSaved }: EditPanduanModalProps) {
  const dialog = useDialog()
  const [activeTab, setActiveTab] = useState<'under' | 'over'>('under')
  const [panduan, setPanduan] = useState<PanduanEkstraksiData>(bacaPanduanEkstraksi)

  // Under state
  const [underJudul, setUnderJudul] = useState(panduan.under.judul)
  const [underRasa, setUnderRasa] = useState(panduan.under.rasa)
  const [underSolusi, setUnderSolusi] = useState(panduan.under.solusi.join('\n'))

  // Over state
  const [overJudul, setOverJudul] = useState(panduan.over.judul)
  const [overRasa, setOverRasa] = useState(panduan.over.rasa)
  const [overSolusi, setOverSolusi] = useState(panduan.over.solusi.join('\n'))

  const handleReset = async () => {
    const confirmed = await dialog.confirm({
      title: 'Reset Panduan',
      pesan: 'Kembalikan seluruh teks panduan ekstraksi ke pengaturan bawaan?',
      confirmText: 'Reset',
      cancelText: 'Batal',
      varian: 'warning',
    })
    if (confirmed) {
      const def = resetPanduanEkstraksi()
      setPanduan(def)
      setUnderJudul(def.under.judul)
      setUnderRasa(def.under.rasa)
      setUnderSolusi(def.under.solusi.join('\n'))
      setOverJudul(def.over.judul)
      setOverRasa(def.over.rasa)
      setOverSolusi(def.over.solusi.join('\n'))
      onSaved?.(def)
      dialog.toast.success('Panduan dikembalikan ke bawaan')
      onClose()
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const underSolusiList = underSolusi
      .split('\n')
      .map((s) => s.trim().replace(/^[•\-*]\s*/, ''))
      .filter(Boolean)

    const overSolusiList = overSolusi
      .split('\n')
      .map((s) => s.trim().replace(/^[•\-*]\s*/, ''))
      .filter(Boolean)

    const updated: PanduanEkstraksiData = {
      under: {
        judul: underJudul.trim() || 'Under-Extracted',
        rasa: underRasa.trim() || 'Karakter rasa belum diisi.',
        solusi: underSolusiList.length > 0 ? underSolusiList : ['Sesuaikan rasio atau gilingan.'],
      },
      over: {
        judul: overJudul.trim() || 'Over-Extracted',
        rasa: overRasa.trim() || 'Karakter rasa belum diisi.',
        solusi: overSolusiList.length > 0 ? overSolusiList : ['Sesuaikan rasio atau gilingan.'],
      },
    }

    simpanPanduanEkstraksi(updated)
    onSaved?.(updated)
    dialog.toast.success('Panduan ekstraksi disimpan')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} judul="Edit Panduan">
      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Switcher Tab */}
        <div className={styles.tabBar} role="tablist">
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'under' ? styles.tabBtnActiveUnder : ''}`}
            onClick={() => setActiveTab('under')}
            role="tab"
            aria-selected={activeTab === 'under'}
          >
            Under-Extract
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'over' ? styles.tabBtnActiveOver : ''}`}
            onClick={() => setActiveTab('over')}
            role="tab"
            aria-selected={activeTab === 'over'}
          >
            Over-Extract
          </button>
        </div>

        {/* Form Body Under-Extract */}
        {activeTab === 'under' && (
          <div className={styles.sectionBox}>
            <FormGroup label="Label Judul" id="under-judul">
              <Input
                id="under-judul"
                value={underJudul}
                onChange={(e) => setUnderJudul(e.target.value)}
                placeholder="Under-Extracted"
              />
            </FormGroup>

            <FormGroup label="Karakter Rasa" id="under-rasa">
              <Textarea
                id="under-rasa"
                value={underRasa}
                onChange={(e) => setUnderRasa(e.target.value)}
                rows={2}
                placeholder="Asam tajam menusuk (sour), asin, body tipis/watery..."
              />
            </FormGroup>

            <FormGroup label="Solusi Penanganan (1 baris per poin)" id="under-solusi">
              <Textarea
                id="under-solusi"
                value={underSolusi}
                onChange={(e) => setUnderSolusi(e.target.value)}
                rows={4}
                placeholder="Grind finer (haluskan gilingan)&#10;Tambah yield / alirkan lebih lama&#10;Naikkan suhu mesin seduh (+1-2°C)"
              />
              <span className={styles.helpText}>
                Tulis satu langkah solusi per baris baru. Baris kosong akan diabaikan secara otomatis.
              </span>
            </FormGroup>
          </div>
        )}

        {/* Form Body Over-Extract */}
        {activeTab === 'over' && (
          <div className={styles.sectionBox}>
            <FormGroup label="Label Judul" id="over-judul">
              <Input
                id="over-judul"
                value={overJudul}
                onChange={(e) => setOverJudul(e.target.value)}
                placeholder="Over-Extracted"
              />
            </FormGroup>

            <FormGroup label="Karakter Rasa" id="over-rasa">
              <Textarea
                id="over-rasa"
                value={overRasa}
                onChange={(e) => setOverRasa(e.target.value)}
                rows={2}
                placeholder="Pahit pekat membakar (harsh bitter), sepat kering (astringent)..."
              />
            </FormGroup>

            <FormGroup label="Solusi Penanganan (1 baris per poin)" id="over-solusi">
              <Textarea
                id="over-solusi"
                value={overSolusi}
                onChange={(e) => setOverSolusi(e.target.value)}
                rows={4}
                placeholder="Grind coarser (kasarkan gilingan)&#10;Kurangi yield / hentikan lebih awal&#10;Turunkan suhu mesin seduh (-1-2°C)"
              />
              <span className={styles.helpText}>
                Tulis satu langkah solusi per baris baru. Baris kosong akan diabaikan secara otomatis.
              </span>
            </FormGroup>
          </div>
        )}

        {/* Footer Actions: 1-word buttons */}
        <footer className={styles.actions}>
          <Button type="button" varian="ghost" onClick={handleReset} title="Kembalikan ke teks bawaan">
            <span>Reset</span>
          </Button>

          <div className={styles.actionsRight}>
            <Button type="button" varian="secondary" onClick={onClose}>
              <span>Batal</span>
            </Button>
            <Button type="submit" varian="primary">
              <span>Simpan</span>
            </Button>
          </div>
        </footer>
      </form>
    </Modal>
  )
}

