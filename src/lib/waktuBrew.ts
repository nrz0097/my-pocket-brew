/**
 * Utilitas format & parsing interval waktu seduh manual brew (Pour)
 */

export function formatWaktu(detik: number): string {
  const d = Math.max(0, Math.floor(detik))
  const m = Math.floor(d / 60)
  const s = d % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function formatDetikRingkas(detik: number): string {
  const d = Math.max(0, Math.floor(detik))
  if (d < 60) return `${d}s`
  const m = Math.floor(d / 60)
  const s = d % 60
  return s > 0 ? `${m}m ${s}s` : `${m}m`
}

export function formatInterval(
  mulai: number,
  selesai?: number,
  format: 'menit' | 'detik' = 'menit',
): string {
  const m = Math.max(0, Math.floor(mulai))
  const s = selesai !== undefined ? Math.max(m, Math.floor(selesai)) : undefined

  if (format === 'detik') {
    return s !== undefined ? `${m} – ${s}s` : `${m}s+`
  }
  return s !== undefined ? `${formatWaktu(m)} – ${formatWaktu(s)}` : `${formatWaktu(m)}+`
}

/**
 * Parsing input string fleksibel (baik angka polos '45' maupun format menit:detik '1:30' atau '01:30')
 */
export function parseWaktuKeDetik(val: string | number): number {
  if (typeof val === 'number') {
    return isNaN(val) ? 0 : Math.max(0, Math.floor(val))
  }
  const clean = String(val).trim()
  if (!clean) return 0

  if (clean.includes(':')) {
    const parts = clean.split(':').map((p) => parseInt(p, 10) || 0)
    if (parts.length === 2) {
      return Math.max(0, parts[0] * 60 + parts[1])
    }
    if (parts.length === 3) {
      return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2])
    }
  }

  const num = parseInt(clean, 10)
  return isNaN(num) ? 0 : Math.max(0, num)
}

/**
 * Konversi detik ke string input sesuai preferensi format
 */
export function detikKeStringInput(detik: number, format: 'menit' | 'detik'): string {
  const d = Math.max(0, Math.floor(detik))
  if (format === 'detik') {
    return String(d)
  }
  return formatWaktu(d)
}

