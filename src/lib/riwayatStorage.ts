import { db } from '../db/db'

export const RENTANG_HARI_RETENSI = 7 // Simpan seluruh kalibrasi dalam 7 hari terakhir

/**
 * Format timestamp menjadi nama hari dan tanggal (misal: "Kamis, 12 Nov")
 */
export function formatHariTitle(timestamp: number): string {
  const d = new Date(timestamp)
  const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getDay()]
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const day = d.getDate()
  const month = months[d.getMonth()]
  return `${namaHari}, ${day} ${month}`
}

/**
 * Format header tanggal grup (misal: "Hari Ini • Kamis, 12 Nov" atau "Kemarin • Rabu, 11 Nov")
 */
export function formatHeaderGrupHari(timestamp: number): string {
  const target = new Date(timestamp)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const isToday =
    target.getDate() === today.getDate() &&
    target.getMonth() === today.getMonth() &&
    target.getFullYear() === today.getFullYear()

  const isYesterday =
    target.getDate() === yesterday.getDate() &&
    target.getMonth() === yesterday.getMonth() &&
    target.getFullYear() === yesterday.getFullYear()

  const labelHari = formatHariTitle(timestamp)
  if (isToday) return `Hari Ini • ${labelHari}`
  if (isYesterday) return `Kemarin • ${labelHari}`
  return labelHari
}

/**
 * Format label ringkas untuk chip/filter tanggal (misal: "Hari Ini", "Kemarin", atau "Kamis, 12 Nov")
 */
export function formatChipHari(timestamp: number): string {
  const target = new Date(timestamp)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const isToday =
    target.getDate() === today.getDate() &&
    target.getMonth() === today.getMonth() &&
    target.getFullYear() === today.getFullYear()

  if (isToday) return 'Hari Ini'

  const isYesterday =
    target.getDate() === yesterday.getDate() &&
    target.getMonth() === yesterday.getMonth() &&
    target.getFullYear() === yesterday.getFullYear()

  if (isYesterday) return 'Kemarin'

  return formatHariTitle(timestamp)
}

/**
 * Format timestamp menjadi jam.menit (misal: "15.32")
 */
export function formatJamMenit(timestamp: number): string {
  const d = new Date(timestamp)
  const jam = String(d.getHours()).padStart(2, '0')
  const menit = String(d.getMinutes()).padStart(2, '0')
  return `${jam}.${menit}`
}

/**
 * Menghasilkan key YYYY-MM-DD untuk grouping tanggal lokal
 */
export function getKeyTanggal(timestamp: number): string {
  const d = new Date(timestamp)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Memastikan data riwayat ekstraksi yang disimpan adalah 7 hari terakhir.
 * Data kalibrasi yang lebih lama dari 7 hari yang lalu otomatis dibersihkan.
 */
export async function pangkasRiwayat7HariTerakhir(): Promise<number> {
  const batasWaktu = Date.now() - RENTANG_HARI_RETENSI * 24 * 60 * 60 * 1000
  const oldShots = await db.ekstraksi
    .filter((s) => s.waktu < batasWaktu)
    .toArray()

  if (oldShots.length > 0) {
    const ids = oldShots.map((s) => s.id)
    await db.ekstraksi.bulkDelete(ids)
    return ids.length
  }
  return 0
}

/**
 * Backward compatibility alias
 */
export const pangkasRiwayatMaksimal7 = pangkasRiwayat7HariTerakhir
