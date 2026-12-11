import { useState } from 'react'
import { CameraIcon, DeviceMobileIcon } from '@phosphor-icons/react'
import { BaristaAvatar } from '../../components/BaristaAvatar'
import { AvatarModal } from './AvatarModal'

export function LocalProfileCard() {
  const [modalAvatarOpen, setModalAvatarOpen] = useState(false)

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: 'var(--space-4)',
          background: 'var(--surface)',
          borderRadius: 'var(--radius-card)',
          border: '1px solid var(--border)',
        }}
      >
        <button
          type="button"
          onClick={() => setModalAvatarOpen(true)}
          title="Ubah foto avatar"
          aria-label="Ubah foto avatar"
          style={{
            position: 'relative',
            width: 48,
            height: 48,
            borderRadius: '50%',
            padding: 0,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BaristaAvatar size={46} />
          <span
            style={{
              position: 'absolute',
              right: -2,
              bottom: -2,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent)',
            }}
          >
            <CameraIcon size={10} weight="bold" />
          </span>
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text)' }}>
            My Pocket Brew
          </span>
          <span
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <DeviceMobileIcon size={13} weight="bold" />
            <span>Penyimpanan Lokal • 100% Offline</span>
          </span>
        </div>
      </div>

      {modalAvatarOpen && (
        <AvatarModal isOpen={modalAvatarOpen} onClose={() => setModalAvatarOpen(false)} />
      )}
    </>
  )
}

