import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { db, bersihkanDuplikatData } from '../db/db'

export interface BackupSettings {
  panduanEkstraksi?: unknown
  baristaAktifId?: string | null
  baristaPhoto?: string | null
  printerConfig?: unknown
  googleReviewPlaceId?: string | null
  googleReviewShopName?: string | null
  tema?: 'light' | 'dark' | null
}

export interface BackupData {
  versi: number
  aplikasi: string
  tanggal: string
  totalRecords: number
  data: {
    barista: unknown[]
    mesin: unknown[]
    grinder: unknown[]
    beans: unknown[]
    ekstraksi: unknown[]
    metodeBrew: unknown[]
    teknikBrew: unknown[]
    resepMenu?: unknown[]
    coffeeJournal?: unknown[]
  }
  pengaturan?: BackupSettings
}

const KEY_LAST_BACKUP = 'gb-last-backup-timestamp'

export function bacaTanggalBackupTerakhir(): string | null {
  const ts = localStorage.getItem(KEY_LAST_BACKUP)
  if (!ts) return null
  const date = new Date(parseInt(ts, 10))
  return isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
}

export function tandaiBackupSelesai() {
  localStorage.setItem(KEY_LAST_BACKUP, String(Date.now()))
}

export async function exportDatabaseKeJSON(): Promise<{ fileName: string; uri?: string }> {
  const [
    barista,
    mesin,
    grinder,
    beans,
    ekstraksi,
    metodeBrew,
    teknikBrew,
    resepMenu,
    coffeeJournal,
  ] = await Promise.all([
    db.barista.toArray(),
    db.mesin.toArray(),
    db.grinder.toArray(),
    db.beans.toArray(),
    db.ekstraksi.toArray(),
    db.metodeBrew.toArray(),
    db.teknikBrew.toArray(),
    db.resepMenu.toArray(),
    db.coffeeJournal.toArray(),
  ])

  // Kumpulkan pengaturan lokal & kustomisasi
  let panduanEkstraksi: unknown = null
  try {
    const raw = localStorage.getItem('gb-panduan-ekstraksi')
    if (raw) panduanEkstraksi = JSON.parse(raw)
  } catch {}

  let printerConfig: unknown = null
  try {
    const raw = localStorage.getItem('gb-printer-config')
    if (raw) printerConfig = JSON.parse(raw)
  } catch {}

  const pengaturan: BackupSettings = {
    panduanEkstraksi,
    baristaAktifId: localStorage.getItem('gb_barista_aktif_id'),
    baristaPhoto: localStorage.getItem('gb-barista-photo'),
    printerConfig,
    googleReviewPlaceId: localStorage.getItem('gb-google-review-place-id'),
    googleReviewShopName: localStorage.getItem('gb-google-review-shop-name'),
    tema: (localStorage.getItem('gb-tema') as 'light' | 'dark') || null,
  }

  const totalRecords =
    barista.length +
    mesin.length +
    grinder.length +
    beans.length +
    ekstraksi.length +
    metodeBrew.length +
    teknikBrew.length +
    resepMenu.length +
    coffeeJournal.length

  const payload: BackupData = {
    versi: 4,
    aplikasi: 'My Pocket Brew',
    tanggal: new Date().toISOString(),
    totalRecords,
    data: {
      barista,
      mesin,
      grinder,
      beans,
      ekstraksi,
      metodeBrew,
      teknikBrew,
      resepMenu,
      coffeeJournal,
    },
    pengaturan,
  }

  const jsonStr = JSON.stringify(payload, null, 2)
  const tglStr = new Date().toISOString().split('T')[0]
  const fileName = `my-pocket-brew-backup-${tglStr}.json`

  if (Capacitor.isNativePlatform()) {
    // 1. Tulis ke Cache directory agar dapat di-share via Android FileProvider
    const fileResult = await Filesystem.writeFile({
      path: fileName,
      data: jsonStr,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    })

    // 2. Simpan juga salinan langsung ke folder Documents
    try {
      await Filesystem.writeFile({
        path: fileName,
        data: jsonStr,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
      })
    } catch (docErr) {
      console.warn('Penyimpanan ke Documents dilewati:', docErr)
    }

    // 3. Tampilkan lembar bagikan / simpan Android native
    try {
      await Share.share({
        title: 'Cadangan My Pocket Brew',
        text: `File cadangan database My Pocket Brew (${tglStr})`,
        url: fileResult.uri,
        dialogTitle: 'Simpan atau Bagikan Cadangan',
      })
    } catch (shareErr) {
      console.warn('Share dibatalkan pengguna:', shareErr)
    }

    tandaiBackupSelesai()
    return { fileName, uri: fileResult.uri }
  } else {
    // Mode Web Browser / PWA
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    tandaiBackupSelesai()
    return { fileName }
  }
}

export function bacaTeksDariFile(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text().catch(() => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(reader.error || new Error('Gagal membaca file'))
        reader.readAsText(file, 'UTF-8')
      })
    })
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error || new Error('Gagal membaca file'))
    reader.readAsText(file, 'UTF-8')
  })
}

export async function importDatabaseDariJSON(file: File): Promise<number> {
  const text = await bacaTeksDariFile(file)
  let payload: BackupData
  try {
    payload = JSON.parse(text) as BackupData
  } catch {
    throw new Error('File yang dipilih bukan berkas JSON yang valid.')
  }

  if (!payload || !payload.data) {
    throw new Error('Format file cadangan tidak sesuai standar My Pocket Brew.')
  }

  const { barista, mesin, grinder, beans, ekstraksi, metodeBrew, teknikBrew, resepMenu, coffeeJournal } = payload.data

  const now = Date.now()
  const stampRestored = (arr: unknown[] | undefined): Record<string, unknown>[] => {
    if (!Array.isArray(arr)) return []
    return arr
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({ ...item, updatedAt: now }))
  }

  const baristaItems = stampRestored(barista)
  const mesinItems = stampRestored(mesin)
  const grinderItems = stampRestored(grinder)
  const beansItems = stampRestored(beans)
  const ekstraksiItems = stampRestored(ekstraksi)
  const metodeItems = stampRestored(metodeBrew)
  const teknikItems = stampRestored(teknikBrew)
  const resepItems = stampRestored(resepMenu)
  const journalItems = stampRestored(coffeeJournal)

  let totalItems = 0

  await db.transaction(
    'rw',
    [db.barista, db.mesin, db.grinder, db.beans, db.ekstraksi, db.metodeBrew, db.teknikBrew, db.resepMenu, db.coffeeJournal],
    async () => {
      if (baristaItems.length > 0) {
        await db.barista.bulkPut(baristaItems as never[])
        totalItems += baristaItems.length
      }
      if (mesinItems.length > 0) {
        await db.mesin.bulkPut(mesinItems as never[])
        totalItems += mesinItems.length
      }
      if (grinderItems.length > 0) {
        await db.grinder.bulkPut(grinderItems as never[])
        totalItems += grinderItems.length
      }
      if (beansItems.length > 0) {
        await db.beans.bulkPut(beansItems as never[])
        totalItems += beansItems.length
      }
      if (ekstraksiItems.length > 0) {
        await db.ekstraksi.bulkPut(ekstraksiItems as never[])
        totalItems += ekstraksiItems.length
      }
      if (metodeItems.length > 0) {
        await db.metodeBrew.bulkPut(metodeItems as never[])
        totalItems += metodeItems.length
      }
      if (teknikItems.length > 0) {
        await db.teknikBrew.bulkPut(teknikItems as never[])
        totalItems += teknikItems.length
      }
      if (resepItems.length > 0) {
        await db.resepMenu.bulkPut(resepItems as never[])
        totalItems += resepItems.length
      }
      if (journalItems.length > 0) {
        await db.coffeeJournal.bulkPut(journalItems as never[])
        totalItems += journalItems.length
      }
    },
  )

  // Bersihkan potensi duplikasi
  try {
    await bersihkanDuplikatData()
  } catch (cleanErr) {
    console.warn('Pembersihan duplikat dilewati:', cleanErr)
  }

  // Pulihkan pengaturan kustom jika tersedia dalam berkas cadangan
  if (payload.pengaturan) {
    const p = payload.pengaturan

    if (p.panduanEkstraksi) {
      try {
        localStorage.setItem('gb-panduan-ekstraksi', JSON.stringify(p.panduanEkstraksi))
        window.dispatchEvent(new CustomEvent('mypocketbrew_panduan_update'))
      } catch (err) {
        console.warn('Gagal memulihkan panduan ekstraksi:', err)
      }
    }

    if (p.baristaAktifId) {
      try {
        localStorage.setItem('gb_barista_aktif_id', p.baristaAktifId)
      } catch {}
    }

    if (p.baristaPhoto) {
      try {
        localStorage.setItem('gb-barista-photo', p.baristaPhoto)
        window.dispatchEvent(new CustomEvent('gb-avatar-updated'))
      } catch {}
    }

    if (p.printerConfig) {
      try {
        localStorage.setItem('gb-printer-config', JSON.stringify(p.printerConfig))
      } catch {}
    }

    if (p.googleReviewPlaceId) {
      try {
        localStorage.setItem('gb-google-review-place-id', p.googleReviewPlaceId)
      } catch {}
    }

    if (p.googleReviewShopName) {
      try {
        localStorage.setItem('gb-google-review-shop-name', p.googleReviewShopName)
      } catch {}
    }

    if (p.tema) {
      try {
        localStorage.setItem('gb-tema', p.tema)
        document.documentElement.dataset.theme = p.tema
      } catch {}
    }
  }

  return totalItems
}
