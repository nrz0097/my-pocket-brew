import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input } from '../../components/ui'
import { BottomSheetSelect } from '../../components/BottomSheetSelect'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { Beans } from '../../db/types'

interface BeansModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: Beans | null
}

export function BeansModal({ isOpen, onClose, itemToEdit }: BeansModalProps) {
  const dialog = useDialog()
  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [roastery, setRoastery] = useState(itemToEdit?.roastery ?? '')
  const [tanggalBeli, setTanggalBeli] = useState(
    () => itemToEdit?.tanggalBeli ?? new Date().toISOString().split('T')[0],
  )
  const [tanggalRoast, setTanggalRoast] = useState(itemToEdit?.tanggalRoast ?? '')
  const [origin, setOrigin] = useState(itemToEdit?.origin ?? '')
  const [proses, setProses] = useState(itemToEdit?.proses ?? '')
  const [roastLevel, setRoastLevel] = useState(itemToEdit?.roastLevel ?? 'Medium')
  const [status, setStatus] = useState<'aktif' | 'habis'>(itemToEdit?.status ?? 'aktif')
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!nama.trim()) {
      setError('Nama beans wajib diisi')
      await dialog.alert({
        title: 'Nama Beans Kosong',
        pesan: 'Nama biji kopi (beans) wajib diisi.',
        varian: 'warning',
      })
      return
    }
    if (!roastery.trim()) {
      setError('Nama roastery wajib diisi')
      await dialog.alert({
        title: 'Roastery Kosong',
        pesan: 'Nama roastery wajib diisi.',
        varian: 'warning',
      })
      return
    }
    if (!tanggalBeli) {
      setError('Tanggal beli wajib diisi')
      await dialog.alert({
        title: 'Tanggal Beli Kosong',
        pesan: 'Tanggal pembelian biji kopi wajib diisi.',
        varian: 'warning',
      })
      return
    }

    try {
      const sanitizedRoast = tanggalRoast.trim() ? tanggalRoast : undefined
      if (itemToEdit) {
        await db.beans.update(itemToEdit.id, {
          nama: nama.trim(),
          roastery: roastery.trim(),
          tanggalBeli,
          tanggalRoast: sanitizedRoast,
          origin: origin.trim() || undefined,
          proses: proses.trim() || undefined,
          roastLevel: roastLevel || undefined,
          status,
        })
      } else {
        await db.beans.add({
          id: crypto.randomUUID(),
          nama: nama.trim(),
          roastery: roastery.trim(),
          tanggalBeli,
          tanggalRoast: sanitizedRoast,
          origin: origin.trim() || undefined,
          proses: proses.trim() || undefined,
          roastLevel: roastLevel || undefined,
          status,
        })
      }
      onClose()
    } catch (err) {
      setError('Gagal menyimpan beans')
      console.error(err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Ubah Beans' : 'Tambah Beans'}
    >
      <form noValidate onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <FormGroup label="Nama Beans" id="beans-nama" helperText={error}>
          <Input
            id="beans-nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Gayo Wine / Ethiopia Guji"
            autoFocus
          />
        </FormGroup>

        <FormGroup label="Roastery" id="beans-roastery">
          <Input
            id="beans-roastery"
            value={roastery}
            onChange={(e) => setRoastery(e.target.value)}
            placeholder="Contoh: Space Roastery"
          />
        </FormGroup>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <FormGroup label="Tgl Beli" id="beans-tgl-beli" helperText="Wajib diisi">
            <Input
              id="beans-tgl-beli"
              type="date"
              value={tanggalBeli}
              onChange={(e) => setTanggalBeli(e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup
            label="Tgl Roast (Opsional)"
            id="beans-tgl-roast"
            helperText="Kosongkan jika tidak tahu"
          >
            <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center' }}>
              <Input
                id="beans-tgl-roast"
                type="date"
                value={tanggalRoast}
                onChange={(e) => setTanggalRoast(e.target.value)}
                style={{ flex: 1 }}
              />
              {tanggalRoast && (
                <button
                  type="button"
                  onClick={() => setTanggalRoast('')}
                  aria-label="Kosongkan tanggal roast"
                  style={{
                    height: 44,
                    padding: '0 8px',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-control)',
                    background: 'var(--surface-2)',
                    color: 'var(--text-muted)',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    touchAction: 'manipulation',
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <FormGroup label="Origin" id="beans-origin">
            <Input
              id="beans-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Contoh: Aceh Gayo"
            />
          </FormGroup>

          <FormGroup label="Proses" id="beans-proses">
            <Input
              id="beans-proses"
              value={proses}
              onChange={(e) => setProses(e.target.value)}
              placeholder="Contoh: Anaerobic"
            />
          </FormGroup>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <FormGroup label="Tingkat Roast" id="beans-roast-level">
            <BottomSheetSelect
              id="beans-roast-level"
              label="Tingkat Roast"
              placeholder="Pilih tingkat roast…"
              value={roastLevel}
              options={[
                { value: 'Light', label: 'Light', sublabel: 'Asam cerah, floral' },
                { value: 'Medium-Light', label: 'Medium-Light', sublabel: 'Fruity, manis seimbang' },
                { value: 'Medium', label: 'Medium', sublabel: 'Body sedang, cokelat/karamel' },
                { value: 'Medium-Dark', label: 'Medium-Dark', sublabel: 'Rendah asam, body tebal' },
                { value: 'Dark', label: 'Dark', sublabel: 'Pahit pekat, smoky' },
              ]}
              onChange={(val) => setRoastLevel(val)}
            />
          </FormGroup>

          <FormGroup label="Status" id="beans-status">
            <BottomSheetSelect
              id="beans-status"
              label="Status Biji Kopi"
              placeholder="Pilih status…"
              value={status}
              options={[
                { value: 'aktif', label: 'Aktif', sublabel: 'Tersedia di bar' },
                { value: 'habis', label: 'Habis (Selesai)', sublabel: 'Arsip stok habis' },
              ]}
              onChange={(val) => setStatus(val as 'aktif' | 'habis')}
            />
          </FormGroup>
        </div>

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
