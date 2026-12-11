/**
 * Manajemen Penyimpanan & Konfigurasi Teks Panduan Ekstraksi Espresso
 * (Under-Extracted & Over-Extracted)
 */

export interface KategoriPanduan {
  judul: string
  rasa: string
  solusi: string[]
}

export interface PanduanEkstraksiData {
  under: KategoriPanduan
  over: KategoriPanduan
}

export const DEFAULT_PANDUAN_EKSTRAKSI: PanduanEkstraksiData = {
  under: {
    judul: 'Under-Extracted',
    rasa: 'Asam tajam menusuk (sour), asin, body tipis/watery, finish cepat hilang.',
    solusi: [
      'Grind finer (haluskan gilingan)',
      'Tambah yield / alirkan lebih lama',
      'Naikkan suhu mesin seduh (+1-2°C)',
      'Ratakan tamping / WDT agar tidak channeling',
    ],
  },
  over: {
    judul: 'Over-Extracted',
    rasa: 'Pahit pekat membakar (harsh bitter), sepat kering (astringent), rasa gosong.',
    solusi: [
      'Grind coarser (kasarkan gilingan)',
      'Kurangi yield / hentikan lebih awal',
      'Turunkan suhu mesin seduh (-1-2°C)',
      'Kurangi dose bubuk jika basket terlalu padat',
    ],
  },
}

const STORAGE_KEY = 'mypocketbrew_panduan_ekstraksi_v1'

export function bacaPanduanEkstraksi(): PanduanEkstraksiData {
  if (typeof window === 'undefined') return DEFAULT_PANDUAN_EKSTRAKSI
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PANDUAN_EKSTRAKSI
    const parsed = JSON.parse(raw) as Partial<PanduanEkstraksiData>
    return {
      under: {
        judul: parsed.under?.judul || DEFAULT_PANDUAN_EKSTRAKSI.under.judul,
        rasa: parsed.under?.rasa || DEFAULT_PANDUAN_EKSTRAKSI.under.rasa,
        solusi: Array.isArray(parsed.under?.solusi) && parsed.under.solusi.length > 0
          ? parsed.under.solusi
          : DEFAULT_PANDUAN_EKSTRAKSI.under.solusi,
      },
      over: {
        judul: parsed.over?.judul || DEFAULT_PANDUAN_EKSTRAKSI.over.judul,
        rasa: parsed.over?.rasa || DEFAULT_PANDUAN_EKSTRAKSI.over.rasa,
        solusi: Array.isArray(parsed.over?.solusi) && parsed.over.solusi.length > 0
          ? parsed.over.solusi
          : DEFAULT_PANDUAN_EKSTRAKSI.over.solusi,
      },
    }
  } catch {
    return DEFAULT_PANDUAN_EKSTRAKSI
  }
}

export function simpanPanduanEkstraksi(data: PanduanEkstraksiData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('mypocketbrew_panduan_update'))
    }
  } catch (e) {
    console.error('Gagal menyimpan panduan ekstraksi:', e)
  }
}

export function resetPanduanEkstraksi(): PanduanEkstraksiData {
  try {
    localStorage.removeItem(STORAGE_KEY)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('mypocketbrew_panduan_update'))
    }
  } catch (e) {
    console.error('Gagal reset panduan ekstraksi:', e)
  }
  return DEFAULT_PANDUAN_EKSTRAKSI
}

