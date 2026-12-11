import Dexie, { type EntityTable } from 'dexie'
import type {
  Barista,
  Beans,
  Ekstraksi,
  Grinder,
  Mesin,
  MetodeBrew,
  TeknikBrew,
  ResepMenu,
  CoffeeJournalEntry,
} from './types'

export const db = new Dexie('my-pocket-brew') as Dexie & {
  barista: EntityTable<Barista, 'id'>
  mesin: EntityTable<Mesin, 'id'>
  grinder: EntityTable<Grinder, 'id'>
  beans: EntityTable<Beans, 'id'>
  ekstraksi: EntityTable<Ekstraksi, 'id'>
  metodeBrew: EntityTable<MetodeBrew, 'id'>
  teknikBrew: EntityTable<TeknikBrew, 'id'>
  resepMenu: EntityTable<ResepMenu, 'id'>
  coffeeJournal: EntityTable<CoffeeJournalEntry, 'id'>
}

// String ids (not auto-increment) so a JSON backup from another phone imports without key collisions.
db.version(1).stores({
  barista: 'id, nama',
  mesin: 'id, nama, arsip',
  grinder: 'id, nama, arsip',
  beans: 'id, nama, status',
  ekstraksi: 'id, waktu, beansId, mesinId, baristaId, [beansId+waktu]',
  metodeBrew: 'id, nama',
  teknikBrew: 'id, nama, metodeId',
})

// Versi 2: Menambahkan tabel resep menu bar beserta takaran
db.version(2).stores({
  resepMenu: 'id, nama, kategori, dibuatPada',
})

// Versi 3: Menambahkan tabel Coffee Journal (etalase koleksi bungkus kopi)
db.version(3).stores({
  coffeeJournal: 'id, namaBeans, roastery, tanggalBeli, dibuatPada',
})

/**
 * Membersihkan data duplikat yang mungkin muncul akibat sinkronisasi cloud sebelumnya
 */
export async function bersihkanDuplikatData(): Promise<string[]> {
  const allDeletedIds: string[] = []
  try {
    // 1. Bersihkan duplikat metodeBrew berdasarkan nama
    const allMetode = await db.metodeBrew.toArray()
    const seenMetode = new Map<string, string>()
    const duplikatMetodeIds: string[] = []

    for (const m of allMetode) {
      const key = m.nama.trim().toLowerCase()
      if (seenMetode.has(key)) {
        duplikatMetodeIds.push(m.id)
      } else {
        seenMetode.set(key, m.id)
      }
    }

    if (duplikatMetodeIds.length > 0) {
      await db.metodeBrew.bulkDelete(duplikatMetodeIds)
      allDeletedIds.push(...duplikatMetodeIds)
    }

    // 2. Bersihkan duplikat barista berdasarkan nama identik
    const allBarista = await db.barista.toArray()
    const seenBarista = new Map<string, string>()
    const duplikatBaristaIds: string[] = []
    for (const b of allBarista) {
      const key = b.nama.trim().toLowerCase()
      if (seenBarista.has(key)) {
        const dipakai = await db.ekstraksi.filter((s) => s.baristaId === b.id).count()
        if (dipakai === 0) {
          duplikatBaristaIds.push(b.id)
        }
      } else {
        seenBarista.set(key, b.id)
      }
    }
    if (duplikatBaristaIds.length > 0) {
      await db.barista.bulkDelete(duplikatBaristaIds)
      allDeletedIds.push(...duplikatBaristaIds)
    }

    // 3. Bersihkan duplikat mesin jika nama dan suhu persis sama
    const allMesin = await db.mesin.toArray()
    const seenMesin = new Map<string, string>()
    const duplikatMesinIds: string[] = []
    const isDummyMesinDeleted = typeof localStorage !== 'undefined' && localStorage.getItem('gb-dummy-deleted-mesin') === 'true'

    for (const m of allMesin) {
      const key = `${m.nama.trim().toLowerCase()}_${m.suhuDefault || 0}`
      if (isDummyMesinDeleted && m.nama.trim().toLowerCase() === 'la marzocco linea mini') {
        const count = await db.ekstraksi.filter((s) => s.mesinId === m.id).count()
        if (count === 0 && !duplikatMesinIds.includes(m.id)) {
          duplikatMesinIds.push(m.id)
          continue
        }
      }
      if (seenMesin.has(key)) {
        const dipakai = await db.ekstraksi.filter((s) => s.mesinId === m.id).count()
        if (dipakai === 0) {
          duplikatMesinIds.push(m.id)
        }
      } else {
        seenMesin.set(key, m.id)
      }
    }
    if (duplikatMesinIds.length > 0) {
      await db.mesin.bulkDelete(duplikatMesinIds)
      allDeletedIds.push(...duplikatMesinIds)
    }

    // 4. Bersihkan duplikat grinder jika nama dan skala persis sama
    const allGrinder = await db.grinder.toArray()
    const seenGrinder = new Map<string, string>()
    const duplikatGrinderIds: string[] = []
    const isDummyGrinderDeleted = typeof localStorage !== 'undefined' && localStorage.getItem('gb-dummy-deleted-grinder') === 'true'

    for (const g of allGrinder) {
      const key = `${g.nama.trim().toLowerCase()}_${(g.catatanSkala || '').trim().toLowerCase()}`
      if (isDummyGrinderDeleted && g.nama.trim().toLowerCase() === 'mahlkönig ek43') {
        const [espressoCount, pouringCount] = await Promise.all([
          db.ekstraksi.filter((s) => s.grinderId === g.id).count(),
          db.teknikBrew.filter((t) => t.grinderId === g.id).count(),
        ])
        if (espressoCount + pouringCount === 0 && !duplikatGrinderIds.includes(g.id)) {
          duplikatGrinderIds.push(g.id)
          continue
        }
      }
      if (seenGrinder.has(key)) {
        const countEkstraksi = await db.ekstraksi.filter((s) => s.grinderId === g.id).count()
        const countTeknik = await db.teknikBrew.filter((t) => t.grinderId === g.id).count()
        if (countEkstraksi + countTeknik === 0) {
          duplikatGrinderIds.push(g.id)
        }
      } else {
        seenGrinder.set(key, g.id)
      }
    }
    if (duplikatGrinderIds.length > 0) {
      await db.grinder.bulkDelete(duplikatGrinderIds)
      allDeletedIds.push(...duplikatGrinderIds)
    }

    // 5. Bersihkan duplikat beans bawaan/identik jika nama & roastery sama dan belum pernah dipakai ekstraksi
    const allBeans = await db.beans.toArray()
    const seenBeans = new Map<string, string>()
    const duplikatBeansIds: string[] = []
    const isDummyBeansDeleted = typeof localStorage !== 'undefined' && localStorage.getItem('gb-dummy-deleted-beans') === 'true'

    for (const b of allBeans) {
      const key = `${b.nama.trim().toLowerCase()}_${(b.roastery || '').trim().toLowerCase()}`
      if (isDummyBeansDeleted && b.nama.trim().toLowerCase() === 'house blend (gayo x mandheling)') {
        const count = await db.ekstraksi.filter((s) => s.beansId === b.id).count()
        if (count === 0 && !duplikatBeansIds.includes(b.id)) {
          duplikatBeansIds.push(b.id)
          continue
        }
      }
      if (seenBeans.has(key)) {
        const countEkstraksi = await db.ekstraksi.filter((s) => s.beansId === b.id).count()
        if (countEkstraksi === 0) {
          duplikatBeansIds.push(b.id)
        }
      } else {
        seenBeans.set(key, b.id)
      }
    }
    if (duplikatBeansIds.length > 0) {
      await db.beans.bulkDelete(duplikatBeansIds)
      allDeletedIds.push(...duplikatBeansIds)
    }
  } catch (err) {
    console.warn('Pembersihan duplikat gagal:', err)
  }
  return allDeletedIds
}
