import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, FormGroup, Input } from '../../components/ui'
import { useDialog } from '../../components/dialog'
import { db } from '../../db/db'
import type { MetodeBrew } from '../../db/types'

interface MetodeBrewModalProps {
  isOpen: boolean
  onClose: () => void
  itemToEdit: MetodeBrew | null
  onSuccess?: (metodeBaru: MetodeBrew) => void
}

export function MetodeBrewModal({
  isOpen,
  onClose,
  itemToEdit,
  onSuccess,
}: MetodeBrewModalProps) {
  const dialog = useDialog()
  const [nama, setNama] = useState(itemToEdit?.nama ?? '')
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const namaClean = nama.trim()

    if (!namaClean) {
      setError('Nama metode alat seduh wajib diisi')
      await dialog.alert({
        title: 'Nama Metode Kosong',
        pesan: 'Masukkan nama alat seduh terlebih dahulu (misal: V60, Kalita Wave, Origami, dll).',
        varian: 'warning',
      })
      return
    }

    try {
      // Cek duplikasi nama (case-insensitive)
      const existing = await db.metodeBrew.toArray()
      const isDuplicate = existing.some(
        (m) =>
          m.id !== itemToEdit?.id &&
          m.nama.trim().toLowerCase() === namaClean.toLowerCase(),
      )

      if (isDuplicate) {
        setError('Nama alat seduh ini sudah ada')
        await dialog.alert({
          title: 'Metode Sudah Ada',
          pesan: `Alat seduh "${namaClean}" sudah terdaftar di database. Gunakan nama lain agar tidak membingungkan.`,
          varian: 'warning',
        })
        return
      }

      if (itemToEdit) {
        await db.metodeBrew.update(itemToEdit.id, {
          nama: namaClean,
        })
        dialog.toast.success(`Metode "${namaClean}" berhasil diperbarui`)
        onSuccess?.({ ...itemToEdit, nama: namaClean })
      } else {
        const idBaru = `metode-${crypto.randomUUID().slice(0, 8)}`
        const itemBaru: MetodeBrew = {
          id: idBaru,
          nama: namaClean,
          bawaan: false,
        }
        await db.metodeBrew.add(itemBaru)
        dialog.toast.success(`Metode "${namaClean}" berhasil ditambahkan`)
        onSuccess?.(itemBaru)
      }
      onClose()
    } catch (err) {
      setError('Gagal menyimpan metode seduh')
      console.error(err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      judul={itemToEdit ? 'Ubah Alat Seduh' : 'Tambah Alat Seduh'}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        autoComplete="off"
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
      >
        <FormGroup
          label="Nama Alat / Metode Seduh"
          id="metode-nama"
          helperText={error || 'Misal: V60, Kalita Wave 155, Origami Dripper, AeroPress'}
        >
          <Input
            id="metode-nama"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value)
              if (error) setError('')
            }}
            placeholder="Contoh: Origami Dripper"
            autoFocus
          />
        </FormGroup>

        <div
          style={{
            display: 'flex',
            gap: 'var(--space-3)',
            justifyContent: 'flex-end',
            marginTop: 'var(--space-2)',
          }}
        >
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

