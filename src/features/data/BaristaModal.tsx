import { useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { Barista } from '../../db/types'

interface BaristaModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: Barista | null
}

export function BaristaModal({ isOpen, onClose, itemToEdit }: BaristaModalProps) {
  const dialog = useDialog()
  const existingBaristas = useLiveQuery(() => db.barista.toArray())
  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedNama = nama.trim()
    if (!trimmedNama) {
      setError('Nama barista wajib diisi')
      await dialog.alert({
        title: 'Nama Barista Kosong',
        pesan: 'Masukkan nama barista terlebih dahulu.',
        varian: 'warning',
      })
      return
    }

    const isDuplicateName = (existingBaristas || []).some(
      (b) => b.id !== itemToEdit?.id && b.nama.trim().toLowerCase() === trimmedNama.toLowerCase(),
    )
    if (isDuplicateName) {
      setError('Nama barista sudah digunakan')
      await dialog.alert({
        title: 'Nama Barista Sudah Ada',
        pesan: `Barista dengan nama "${trimmedNama}" sudah terdaftar. Gunakan nama yang berbeda.`,
        varian: 'warning',
      })
      return
    }

    try {
      if (itemToEdit) {
        await db.barista.update(itemToEdit.id, { nama: trimmedNama })
      } else {
        await db.barista.add({
          id: crypto.randomUUID(),
          nama: trimmedNama,
          dibuatPada: Date.now(),
        })
      }
      onClose()
    } catch (err) {
      setError('Gagal menyimpan barista')
      console.error(err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Ubah Barista' : 'Tambah Barista'}
    >
      <form noValidate onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <FormGroup label="Nama Barista" id="barista-nama" helperText={error}>
          <Input
            id="barista-nama"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value)
              if (error) setError('')
            }}
            placeholder="Contoh: Rian"
            autoFocus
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
