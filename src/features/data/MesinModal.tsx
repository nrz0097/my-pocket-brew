import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { Mesin } from '../../db/types'

interface MesinModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: Mesin | null
}

export function MesinModal({ isOpen, onClose, itemToEdit }: MesinModalProps) {
  const dialog = useDialog()
  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [suhuDefault, setSuhuDefault] = useState<string>(
    itemToEdit?.suhuDefault !== undefined ? String(itemToEdit.suhuDefault) : '93',
  )
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!nama.trim()) {
      setError('Nama mesin espresso wajib diisi')
      await dialog.alert({
        title: 'Nama Mesin Kosong',
        pesan: 'Masukkan nama mesin espresso terlebih dahulu.',
        varian: 'warning',
      })
      return
    }

    const suhuNum = suhuDefault ? parseFloat(suhuDefault) : undefined

    try {
      if (itemToEdit) {
        await db.mesin.update(itemToEdit.id, {
          nama: nama.trim(),
          suhuDefault: suhuNum,
        })
      } else {
        await db.mesin.add({
          id: crypto.randomUUID(),
          nama: nama.trim(),
          suhuDefault: suhuNum,
          arsip: false,
        })
      }
      onClose()
    } catch (err) {
      setError('Gagal menyimpan mesin')
      console.error(err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Ubah Mesin Espresso' : 'Tambah Mesin Espresso'}
    >
      <form noValidate onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <FormGroup label="Nama Mesin" id="mesin-nama" helperText={error}>
          <Input
            id="mesin-nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: La Marzocco Linea Mini"
            autoFocus
          />
        </FormGroup>

        <FormGroup
          label="Suhu Air Default (°C)"
          id="mesin-suhu"
          helperText="Otomatis mengisi form shot saat mesin ini dipilih"
        >
          <Input
            id="mesin-suhu"
            type="number"
            step="0.5"
            value={suhuDefault}
            onChange={(e) => setSuhuDefault(e.target.value)}
            placeholder="Contoh: 93"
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
