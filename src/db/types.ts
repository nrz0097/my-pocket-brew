export type GrindSize = 'fine' | 'medium-fine' | 'medium' | 'coarse'
export type JumlahShot = 'single' | 'double'

export interface Barista {
  id: string
  nama: string
  dibuatPada: number
  updatedAt?: number
}

export interface Mesin {
  id: string
  nama: string
  suhuDefault?: number
  arsip: boolean
  dibuatPada?: number
  updatedAt?: number
}

export interface Grinder {
  id: string
  nama: string
  catatanSkala?: string
  arsip: boolean
  dibuatPada?: number
  updatedAt?: number
}

export interface Beans {
  id: string
  nama: string
  roastery: string
  tanggalBeli: string
  tanggalRoast?: string
  origin?: string
  proses?: string
  roastLevel?: string
  status: 'aktif' | 'habis'
  dibuatPada?: number
  updatedAt?: number
}

export interface Ekstraksi {
  id: string
  baristaId: string
  mesinId: string
  grinderId?: string
  beansId: string
  waktu: number
  grindSize: GrindSize
  grindSetting?: string
  doseGram: number
  shot: JumlahShot
  suhu?: number
  durasiDetik: number
  yieldGram: number
  rasa?: string
  catatan?: string
  acuan: boolean
  dibuatPada?: number
  updatedAt?: number
}

export interface MetodeBrew {
  id: string
  nama: string
  bawaan: boolean
  dibuatPada?: number
  updatedAt?: number
}

export type AksiLangkah = 'bloom' | 'pour' | 'swirl' | 'stir' | 'tunggu' | 'drawdown'

export interface LangkahBrew {
  mulaiDetik: number
  selesaiDetik?: number
  durasiDetik?: number
  aksi: AksiLangkah
  targetAirGram?: number
  catatan?: string
}

export interface TeknikBrew {
  id: string
  nama: string
  metodeId: string
  grinderId?: string
  doseGram: number
  grindSize: GrindSize
  grindSetting?: string
  suhu: number
  langkah: LangkahBrew[]
  tastingNotes?: string
  catatan?: string
  dibuatPada?: number
  updatedAt?: number
}

export type SuhuSaji = 'dingin' | 'panas' | 'keduanya'

export interface BahanResep {
  nama: string
  takaran: string
}

export interface ResepMenu {
  id: string
  nama: string
  kategori: string
  suhuSaji: SuhuSaji
  gelasUkuran?: string
  bahan: BahanResep[]
  langkah?: string[]
  catatan?: string
  dibuatPada: number
  updatedAt?: number
  urutan?: number
}

export interface CoffeeJournalEntry {
  id: string
  namaBeans: string
  tanggalBeli: string
  roastery: string
  proses?: string
  profilRoasting?: string
  beratGram?: number
  harga?: number
  notes?: string
  catatan?: string
  fotoDataUrl?: string
  dibuatPada: number
  updatedAt?: number
}

