import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { Grinder } from '../../db/types'

interface GrinderModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: Grinder | null
}

export function GrinderModal({ isOpen, onClose, itemToEdit }: GrinderModalProps) {
  const dialog = useDialog()
  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [catatanSkala, setCatatanSkala] = useState(itemToEdit?.catatanSkala ?? '')
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!nama.trim()) {
      setError('Nama grinder wajib diisi')
      await dialog.alert({
        title: 'Nama Grinder Kosong',
        pesan: 'Masukkan nama grinder terlebih dahulu.',
        varian: 'warning',
      })
      return
    }

    try {
      if (itemToEdit) {
        await db.grinder.update(itemToEdit.id, {
          nama: nama.trim(),
          catatanSkala: catatanSkala.trim() || undefined,
        })
      } else {
        await db.grinder.add({
          id: crypto.randomUUID(),
          nama: nama.trim(),
          catatanSkala: catatanSkala.trim() || undefined,
          arsip: false,
        })
      }
      onClose()
    } catch (err) {
      setError('Gagal menyimpan grinder')
      console.error(err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Ubah Grinder' : 'Tambah Grinder'}
    >
      <form noValidate onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <FormGroup label="Nama Grinder" id="grinder-nama" helperText={error}>
          <Input
            id="grinder-nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Mahlkönig EK43 / Mazzer Mini"
            autoFocus
          />
        </FormGroup>

        <FormGroup
          label="Catatan Skala / Dialing"
          id="grinder-skala"
          helperText="Panduan setting (misal: 0 = paling halus, step 0.5, atau 1-30 klik)"
        >
          <Input
            id="grinder-skala"
            value={catatanSkala}
            onChange={(e) => setCatatanSkala(e.target.value)}
            placeholder="Contoh: Step 0.5, 0 = fine"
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
