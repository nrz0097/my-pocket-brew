export type CompassMode = 'brew' | 'espresso'

export type CompassZone =
  | 'balanced'
  | 'strong'
  | 'weak'
  | 'under'
  | 'over'
  | 'under-strong'
  | 'over-strong'
  | 'under-weak'
  | 'over-weak'

export interface FlavorPreset {
  id: string
  label: string
  hint: string
  /** Normalized X coordinate: -1 (Under-extracted) to +1 (Over-extracted) */
  x: number
  /** Normalized Y coordinate: -1 (Strong / Top) to +1 (Weak / Bottom) */
  y: number
}

export interface CompassRecommendation {
  zone: CompassZone
  statusLabel: string
  /** Whether the brew is already in the balanced sweet spot */
  isBalanced: boolean
  /** Headline directional actions, e.g. ["Extract More", "Less Coffee"] */
  directions: string[]
  /** Concrete barista steps in Indonesian */
  steps: string[]
  /** Short practical barista tip */
  tip: string
}

export const FLAVOR_PRESETS_BREW: FlavorPreset[] = [
  { id: 'balanced', label: 'Balanced', hint: 'Manis & seimbang', x: 0, y: 0 },
  { id: 'sour', label: 'Sour', hint: 'Asam tajam', x: -0.78, y: 0.12 },
  { id: 'salty', label: 'Salty', hint: 'Asin / gurih tajam', x: -0.82, y: -0.22 },
  { id: 'watery', label: 'Watery', hint: 'Encer & tipis', x: -0.58, y: 0.65 },
  { id: 'weak', label: 'Weak / Faint', hint: 'Hambar / kurang kuat', x: 0, y: 0.78 },
  { id: 'astringent', label: 'Astringent', hint: 'Sepat & kering', x: 0.62, y: 0.58 },
  { id: 'bitter', label: 'Bitter', hint: 'Pahit menusuk', x: 0.82, y: -0.05 },
  { id: 'dry', label: 'Dry / Intense', hint: 'Kering & terlalu pekat', x: 0.68, y: -0.52 },
  { id: 'overwhelming', label: 'Overwhelming', hint: 'Terlalu kuat / berat', x: 0.12, y: -0.8 },
  { id: 'beefy', label: 'Bulky / Dull', hint: 'Berat & kusam', x: -0.6, y: -0.62 },
]

export const FLAVOR_PRESETS_ESPRESSO: FlavorPreset[] = [
  { id: 'balanced', label: 'Balanced', hint: 'Manis, syrupy & bersih', x: 0, y: 0 },
  { id: 'sour', label: 'Sour', hint: 'Asam tajam / cepat', x: -0.8, y: 0.08 },
  { id: 'salty', label: 'Salty / Heavy', hint: 'Asin & terlalu pekat', x: -0.68, y: -0.58 },
  { id: 'watery', label: 'Thin / Sour', hint: 'Tipis & asam', x: -0.6, y: 0.62 },
  { id: 'weak', label: 'Weak / Dilute', hint: 'Encer (rasio kepanjangan)', x: 0, y: 0.78 },
  { id: 'astringent', label: 'Astringent', hint: 'Sepat / channeling', x: 0.64, y: 0.56 },
  { id: 'bitter', label: 'Bitter', hint: 'Pahit & gosong', x: 0.82, y: -0.04 },
  { id: 'intense', label: 'Harsh / Intense', hint: 'Terlalu pekat & pahit', x: 0.62, y: -0.6 },
  { id: 'overwhelming', label: 'Too Strong', hint: 'Terlalu kental / berat', x: 0, y: -0.8 },
]

/**
 * Determine which of the 9 compass zones a normalized (x, y) point falls into.
 * Center circle radius <= 0.34 is the green balanced zone.
 */
export function detectCompassZone(x: number, y: number): CompassZone {
  const dist = Math.hypot(x, y)
  if (dist <= 0.34) return 'balanced'

  // Angle in degrees: 0 = right (Over), 90 = bottom (Weak), -90 = top (Strong), 180/-180 = left (Under)
  const angle = (Math.atan2(y, x) * 180) / Math.PI

  if (angle >= -22.5 && angle < 22.5) return 'over'
  if (angle >= 22.5 && angle < 67.5) return 'over-weak'
  if (angle >= 67.5 && angle < 112.5) return 'weak'
  if (angle >= 112.5 && angle < 157.5) return 'under-weak'
  if (angle >= 157.5 || angle < -157.5) return 'under'
  if (angle >= -157.5 && angle < -112.5) return 'under-strong'
  if (angle >= -112.5 && angle < -67.5) return 'strong'
  return 'over-strong'
}

export function getCompassRecommendation(
  mode: CompassMode,
  x: number,
  y: number,
): CompassRecommendation {
  const zone = detectCompassZone(x, y)

  if (mode === 'brew') {
    switch (zone) {
      case 'balanced':
        return {
          zone,
          statusLabel: 'Zona Hijau (Seimbang)',
          isBalanced: true,
          directions: ['Pertahankan Resep'],
          steps: [
            'Ekstraksi dan kekuatan seduhan sudah berada di titik seimbang.',
            'Catat grind size, suhu air, dan total waktu seduh sebagai acuan resep.',
          ],
          tip: 'Jika ingin sedikit lebih manis atau bersih, geser grind size 1 klik saja untuk eksperimen.',
        }
      case 'under':
        return {
          zone,
          statusLabel: 'Under-extracted (Asam / Kurang)',
          isBalanced: false,
          directions: ['Extract More'],
          steps: [
            'Haluskan gilingan (finer grind) 1–2 klik.',
            'Perlama waktu seduh atau tambah agitasi / swirl ringan saat pouring.',
            'Pertimbangkan menaikkan suhu air sedikit (+1–2°C).',
          ],
          tip: 'Ubah satu variabel dulu (paling efektif mulai dari grind size) agar mudah dievaluasi.',
        }
      case 'over':
        return {
          zone,
          statusLabel: 'Over-extracted (Pahit / Sepat)',
          isBalanced: false,
          directions: ['Extract Less'],
          steps: [
            'Kasarkan gilingan (coarser grind) 1–2 klik.',
            'Persingkat waktu seduh atau kurangi adukan / agitasi saat menuang.',
            'Pertimbangkan menurunkan suhu air sedikit (-1–2°C).',
          ],
          tip: 'Aliran tuangan yang lebih lembut membantu mencegah fines menyumbat filter.',
        }
      case 'strong':
        return {
          zone,
          statusLabel: 'Terlalu Pekat (Strong)',
          isBalanced: false,
          directions: ['Less Coffee'],
          steps: [
            'Kurangi dosis kopi dengan berat air tetap (rasio lebih tinggi, misal 1:15 ke 1:16).',
            'Atau tambah sedikit air bypass setelah seduhan selesai.',
          ],
          tip: 'Menjaga berat air tetap dan mengubah dosis kopi membuat waktu seduh lebih konsisten.',
        }
      case 'weak':
        return {
          zone,
          statusLabel: 'Terlalu Encer (Weak)',
          isBalanced: false,
          directions: ['More Coffee'],
          steps: [
            'Tambah dosis kopi dengan berat air tetap (rasio lebih rapat, misal 1:16 ke 1:15).',
            'Atau kurangi total air seduhan jika dosis kopi tidak bisa ditambah.',
          ],
          tip: 'Menambah dosis kopi adalah cara paling rapi menaikkan body tanpa merusak keseimbangan rasa.',
        }
      case 'under-strong':
        return {
          zone,
          statusLabel: 'Under-extracted & Pekat',
          isBalanced: false,
          directions: ['Extract More', 'Less Coffee'],
          steps: [
            'Kurangi dosis kopi (atau naikkan rasio air) agar seduhan lebih ringan.',
            'Haluskan gilingan (finer grind) agar ekstraksi meningkat dan rasa asam berkurang.',
          ],
          tip: 'Rasa asin dan berat sering muncul saat dosis terlalu banyak tapi gilingan kurang halus.',
        }
      case 'under-weak':
        return {
          zone,
          statusLabel: 'Under-extracted & Encer',
          isBalanced: false,
          directions: ['Extract More', 'More Coffee'],
          steps: [
            'Haluskan gilingan (finer grind) untuk meningkatkan ekstraksi sekaligus kekuatan rasa.',
            'Jika masih terasa tipis, tambah sedikit dosis kopi (rasio lebih rapat).',
          ],
          tip: 'Menghaluskan gilingan saja sering sudah cukup mengangkat rasa sekaligus body.',
        }
      case 'over-strong':
        return {
          zone,
          statusLabel: 'Over-extracted & Pekat',
          isBalanced: false,
          directions: ['Extract Less', 'Less Coffee'],
          steps: [
            'Kasarkan gilingan (coarser grind) untuk mengurangi rasa pahit dan kering.',
            'Kurangi dosis kopi (rasio air lebih besar) agar rasa tidak terlalu menekan.',
          ],
          tip: 'Mengasarkan gilingan akan mempercepat drawdown sehingga rasa pahit langsung berkurang.',
        }
      case 'over-weak':
        return {
          zone,
          statusLabel: 'Over-extracted & Encer',
          isBalanced: false,
          directions: ['Extract Less', 'More Coffee'],
          steps: [
            'Kasarkan gilingan (coarser grind) untuk menghilangkan rasa sepat dan kering.',
            'Tambah dosis kopi (rasio lebih rapat) supaya body lebih berisi.',
          ],
          tip: 'Rasa sepat namun encer biasanya menandakan channeling atau rasio air terlalu besar.',
        }
    }
  }

  // Espresso mode
  switch (zone) {
    case 'balanced':
      return {
        zone,
        statusLabel: 'Sweet Spot Espresso',
        isBalanced: true,
        directions: ['Kunci Kalibrasi'],
        steps: [
          'Espresso sudah seimbang antara manis, acidity, dan body.',
          'Simpan dose, yield, grind setting, dan waktu shot ini sebagai acuan di Dial-in.',
        ],
        tip: 'Pastikan distribusi dan tamping konsisten agar shot berikutnya tetap di titik ini.',
      }
    case 'under':
      return {
        zone,
        statusLabel: 'Under-extracted (Asam Tajam)',
        isBalanced: false,
        directions: ['Tambah Yield', 'Haluskan Grind'],
        steps: [
          'Perpanjang yield (misal dari 1:2 ke 1:2.2 atau 1:2.5) agar ekstraksi lebih tuntas.',
          'Jika waktu shot terlalu cepat (< 24 detik), haluskan gilingan sedikit.',
        ],
        tip: 'Untuk biji light–medium roast, rasio yield sedikit lebih panjang sering langsung membuka rasa manis.',
      }
    case 'over':
      return {
        zone,
        statusLabel: 'Over-extracted (Pahit / Sepat)',
        isBalanced: false,
        directions: ['Kurangi Yield', 'Kasarkan Grind'],
        steps: [
          'Persingkat yield (misal dari 1:2.5 ke 1:2) agar bagian pahit di akhir tidak ikut masuk.',
          'Jika waktu shot terlalu lama (> 34 detik), kasarkan gilingan sedikit.',
        ],
        tip: 'Jika terasa pahit sekaligus asam, periksa puck prep karena kemungkinan terjadi channeling.',
      }
    case 'strong':
      return {
        zone,
        statusLabel: 'Terlalu Pekat (Too Strong)',
        isBalanced: false,
        directions: ['Perpanjang Yield'],
        steps: [
          'Naikkan yield (rasio lebih panjang) dengan dose tetap.',
          'Jika rasa jadi agak pahit setelah yield ditambah, kasarkan gilingan sedikit.',
        ],
        tip: 'Rasio ristretto (1:1.5) memang pekat; geser ke 1:2 untuk tekstur lebih seimbang.',
      }
    case 'weak':
      return {
        zone,
        statusLabel: 'Terlalu Encer (Weak)',
        isBalanced: false,
        directions: ['Persingkat Yield'],
        steps: [
          'Kurangi yield (rasio lebih pendek, misal dari 1:2.5 ke 1:2) dengan dose tetap.',
          'Jika rasa jadi terlalu asam setelah yield dipendekkan, haluskan gilingan sedikit.',
        ],
        tip: 'Menjaga dose tetap sesuai kapasitas basket membuat kalibrasi espresso jauh lebih stabil.',
      }
    case 'under-strong':
      return {
        zone,
        statusLabel: 'Under-extracted & Pekat',
        isBalanced: false,
        directions: ['Perpanjang Yield', 'Sedikit Lebih Halus'],
        steps: [
          'Tambah yield secara bertahap (misal +4–6 gr) untuk menaikkan ekstraksi sekaligus melunakkan kepekatan.',
          'Jika aliran terlalu deras, haluskan gilingan sedikit.',
        ],
        tip: 'Shot terlalu pendek (ristretto) yang kurang terekstrak biasanya terasa asin dan sangat tajam.',
      }
    case 'under-weak':
      return {
        zone,
        statusLabel: 'Under-extracted & Encer',
        isBalanced: false,
        directions: ['Haluskan Grind', 'Cek Dose'],
        steps: [
          'Haluskan gilingan (finer grind) agar shot lebih lambat, lebih manis, dan lebih kental.',
          'Pastikan dose sesuai kapasitas basket (tidak terlalu sedikit).',
        ],
        tip: 'Shot yang mengalir terlalu cepat (< 20 detik) hampir selalu menghasilkan rasa asam dan tipis.',
      }
    case 'over-strong':
      return {
        zone,
        statusLabel: 'Over-extracted & Pekat',
        isBalanced: false,
        directions: ['Kasarkan Grind', 'Kurangi Dose / Suhu'],
        steps: [
          'Kasarkan gilingan (coarser grind) agar aliran lebih lancar dan rasa pahit berkurang.',
          'Pertimbangkan menurunkan suhu mesin 1–2°C untuk dark roast.',
        ],
        tip: 'Shot yang tersedak (choked, > 38 detik) menghasilkan rasa sangat pekat dan gosong.',
      }
    case 'over-weak':
      return {
        zone,
        statusLabel: 'Over-extracted & Encer',
        isBalanced: false,
        directions: ['Persingkat Yield', 'Cek Channeling'],
        steps: [
          'Kurangi yield (rasio lebih pendek) agar rasa tidak terlalu encer dan pahit di akhir.',
          'Perbaiki distribusi bubuk (WDT) dan tamping rata untuk mencegah channeling.',
        ],
        tip: 'Rasa sepat dan encer di espresso paling sering dipicu rasio terlalu panjang atau channeling.',
      }
  }
}

export const COMPASS_LEGEND: Record<CompassMode, { title: string; detail: string }[]> = {
  brew: [
    { title: 'Extract More', detail: 'Haluskan gilingan &/atau perlama waktu seduh' },
    { title: 'Extract Less', detail: 'Kasarkan gilingan &/atau persingkat waktu seduh' },
    { title: 'More Coffee', detail: 'Tambah dosis kopi (rasio lebih rapat, air tetap)' },
    { title: 'Less Coffee', detail: 'Kurangi dosis kopi (rasio lebih besar, air tetap)' },
  ],
  espresso: [
    { title: 'Tambah Yield', detail: 'Rasio output lebih panjang → ekstraksi naik, lebih ringan' },
    { title: 'Kurangi Yield', detail: 'Rasio output lebih pendek → lebih pekat, pahit berkurang' },
    { title: 'Haluskan Grind', detail: 'Aliran lebih lambat → ekstraksi & body meningkat' },
    { title: 'Kasarkan Grind', detail: 'Aliran lebih cepat → mengurangi pahit & sepat' },
  ],
}
