import { db } from '../../db/db'
import type { ResepMenu, SuhuSaji, BahanResep } from '../../db/types'

/**
 * Memvalidasi dan menormalkan data resep dari file JSON.
 * Menerima format:
 * 1. Array resep: ResepMenu[]
 * 2. Object pembungkus: { resepMenu: ResepMenu[] } atau { items: ResepMenu[] } atau { data: ResepMenu[] }
 */
export function normalisasiResepJSON(parsed: unknown): ResepMenu[] {
  let rawList: unknown[] = []

  if (Array.isArray(parsed)) {
    rawList = parsed
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>
    if (Array.isArray(obj.resepMenu)) {
      rawList = obj.resepMenu
    } else if (Array.isArray(obj.items)) {
      rawList = obj.items
    } else if (Array.isArray(obj.recipes)) {
      rawList = obj.recipes
    } else if (Array.isArray(obj.data)) {
      rawList = obj.data
    }
  }

  if (rawList.length === 0) {
    throw new Error('Format file JSON tidak sesuai atau tidak berisi data resep.')
  }

  const now = Date.now()
  const validRecipes: ResepMenu[] = []

  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i]
    if (!item || typeof item !== 'object') continue
    const r = item as Record<string, unknown>

    const nama = typeof r.nama === 'string' ? r.nama.trim() : ''
    if (!nama) continue

    const kategori = typeof r.kategori === 'string' ? r.kategori.trim() : 'Lainnya'

    let suhuSaji: SuhuSaji = 'keduanya'
    if (r.suhuSaji === 'dingin' || r.suhuSaji === 'panas' || r.suhuSaji === 'keduanya') {
      suhuSaji = r.suhuSaji
    }

    const bahan: BahanResep[] = []
    if (Array.isArray(r.bahan)) {
      r.bahan.forEach((b) => {
        if (b && typeof b === 'object') {
          const bObj = b as Record<string, unknown>
          const bNama = typeof bObj.nama === 'string' ? bObj.nama.trim() : ''
          const bTakaran = typeof bObj.takaran === 'string' ? bObj.takaran.trim() : ''
          if (bNama) {
            bahan.push({ nama: bNama, takaran: bTakaran })
          }
        }
      })
    }

    const langkah: string[] = []
    if (Array.isArray(r.langkah)) {
      r.langkah.forEach((l) => {
        if (typeof l === 'string' && l.trim()) {
          langkah.push(l.trim())
        }
      })
    }

    const id = typeof r.id === 'string' && r.id.trim()
      ? r.id.trim()
      : `resep-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

    validRecipes.push({
      id,
      nama,
      kategori,
      suhuSaji,
      gelasUkuran: typeof r.gelasUkuran === 'string' ? r.gelasUkuran.trim() : undefined,
      bahan,
      langkah: langkah.length > 0 ? langkah : undefined,
      catatan: typeof r.catatan === 'string' ? r.catatan.trim() : undefined,
      dibuatPada: now - (rawList.length - i) * 1000,
    })
  }

  if (validRecipes.length === 0) {
    throw new Error('Tidak ditemukan data resep yang valid dalam file JSON.')
  }

  return validRecipes
}

/**
 * Mengimpor resep dari File (objek File dari input file HTML)
 */
export async function importResepDariFile(file: File): Promise<number> {
  const text = await file.text()
  const parsed = JSON.parse(text)
  const recipes = normalisasiResepJSON(parsed)

  await db.resepMenu.bulkPut(recipes)

  return recipes.length
}

