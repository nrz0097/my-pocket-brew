import { useState, useRef } from 'react'
import { CameraIcon, TrashIcon } from '@phosphor-icons/react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/ui'
import { BaristaAvatar } from '../../components/BaristaAvatar'
import { useDialog } from '../../components/dialog'

interface AvatarModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AvatarModal({ isOpen, onClose }: AvatarModalProps) {
  const dialog = useDialog()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState<string | null>(() => localStorage.getItem('gb-barista-photo'))

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      dialog.toast.info('Pilih file gambar (JPG, PNG, atau WebP).')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX = 320
        const w = img.width
        const h = img.height
        const minSide = Math.min(w, h)
        const sx = (w - minSide) / 2
        const sy = (h - minSide) / 2

        canvas.width = MAX
        canvas.height = MAX
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, MAX, MAX)
          const compressed = canvas.toDataURL('image/jpeg', 0.85)
          localStorage.setItem('gb-barista-photo', compressed)
          setPhoto(compressed)
          window.dispatchEvent(new Event('gb-avatar-updated'))
          dialog.toast.success('Foto avatar berhasil disimpan!')
        }
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleHapusFoto = async () => {
    const confirmed = await dialog.confirm({
      title: 'Hapus Foto Avatar',
      pesan: 'Kembalikan foto avatar ke ilustrasi bawaan?',
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      localStorage.removeItem('gb-barista-photo')
      setPhoto(null)
      window.dispatchEvent(new Event('gb-avatar-updated'))
      dialog.toast.info('Foto avatar dikembalikan ke bawaan')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} judul="Foto Avatar">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-2) 0' }}>
        <div
          style={{
            padding: '4px',
            borderRadius: '50%',
            border: '2px solid var(--accent)',
            boxShadow: 'var(--shadow-md)',
            background: 'var(--surface)',
          }}
        >
          <BaristaAvatar size={108} />
        </div>

        <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center', maxWidth: '32ch', lineHeight: 1.5 }}>
          {photo
            ? 'Foto profil kustom aktif dan tersimpan secara lokal di perangkat ini.'
            : 'Unggah foto barista atau gunakan ilustrasi profil bawaan.'}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <div style={{ display: 'flex', gap: 'var(--space-2)', width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button type="button" varian="primary" onClick={() => fileInputRef.current?.click()}>
            <CameraIcon size={18} weight="bold" />
            <span>Unggah</span>
          </Button>

          {photo && (
            <Button type="button" varian="danger" onClick={handleHapusFoto}>
              <TrashIcon size={18} />
              <span>Hapus</span>
            </Button>
          )}

          <Button type="button" varian="secondary" onClick={onClose}>
            <span>Tutup</span>
          </Button>
        </div>
      </div>
    </Modal>
  )
}
