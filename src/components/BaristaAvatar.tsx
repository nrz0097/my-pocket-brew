import { useState, useEffect } from 'react'

export function BaristaAvatar({ size = 44 }: { size?: number }) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem('gb-barista-photo') || null
    } catch {
      return null
    }
  })
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    const handleUpdate = () => {
      try {
        setPhotoUrl(localStorage.getItem('gb-barista-photo') || null)
        setImgError(false)
      } catch {
        setPhotoUrl(null)
      }
    }

    handleUpdate()
    window.addEventListener('storage', handleUpdate)
    window.addEventListener('gb-avatar-updated', handleUpdate)
    return () => {
      window.removeEventListener('storage', handleUpdate)
      window.removeEventListener('gb-avatar-updated', handleUpdate)
    }
  }, [])

  if (photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt="Foto Avatar Barista"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        crossOrigin="anonymous"
        onError={() => setImgError(true)}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          display: 'block',
          boxShadow: 'var(--shadow-sm)',
        }}
      />
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ borderRadius: '50%', display: 'block' }}
      aria-label="Avatar Barista"
    >
      {/* Background soft pastel circle */}
      <circle cx="50" cy="50" r="50" fill="#E0E7FE" />
      <circle cx="50" cy="50" r="46" fill="#D6DEFC" />

      {/* Neck */}
      <rect x="45" y="44" width="10" height="12" rx="3" fill="#F8C8A0" />
      <path d="M45 44 L55 44 L50 49 Z" fill="#E2AD84" opacity="0.5" />

      {/* Head */}
      <circle cx="50" cy="33" r="16" fill="#F8C8A0" />

      {/* Hair (Clean flat barista hairstyle) */}
      <path
        d="M34 32 C34 21 40 17 50 17 C60 17 66 21 66 32 C66 34 64 36 62 35 C60 29 57 23 50 23 C43 23 39 29 37 35 C35 36 34 34 34 32 Z"
        fill="#262B33"
      />
      {/* Subtle sideburns */}
      <path d="M35 32 L37 36 L38 33 Z" fill="#262B33" />
      <path d="M65 32 L63 36 L62 33 Z" fill="#262B33" />

      {/* Eyes & Smile */}
      <circle cx="45" cy="33.5" r="1.6" fill="#262B33" />
      <circle cx="55" cy="33.5" r="1.6" fill="#262B33" />
      <path
        d="M47 38.5 Q50 41.5 53 38.5"
        stroke="#262B33"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Shirt (White crewneck) */}
      <path d="M32 58 Q50 64 68 58 L72 74 L28 74 Z" fill="#FFFFFF" />

      {/* Shoulders & Torso */}
      <path d="M20 100 C20 74 31 58 50 58 C69 58 80 74 80 100 Z" fill="#1E2229" />

      {/* Specialty Barista Apron (Dark roast brown / leather) */}
      <path d="M36 68 L39 100 L61 100 L64 68 Z" fill="#3D2E28" />

      {/* Leather Cross-Straps with brass rivets */}
      <line x1="38" y1="68" x2="45" y2="56" stroke="#C27803" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="62" y1="68" x2="55" y2="56" stroke="#C27803" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="39" cy="68" r="1.5" fill="#F59E0B" />
      <circle cx="61" cy="68" r="1.5" fill="#F59E0B" />

      {/* Barista Coffee Cup Emblem on Apron Pocket */}
      <circle cx="50" cy="80" r="5.5" fill="#F59E0B" />
      <path
        d="M48 78.5 H52 V81.5 Q50 83 48 81.5 Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}
