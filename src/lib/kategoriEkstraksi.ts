export type KategoriEkstraksi = 'Ristretto' | 'Espresso' | 'Lungo'

export interface InfoKategoriEkstraksi {
  kategori: KategoriEkstraksi
  label: string
  rasioRange: string
  deskripsi: string
  warna: string
  bgWarna: string
  karakter: string[]
}

export function klasifikasiEkstraksi(rasio: number): InfoKategoriEkstraksi {
  if (rasio <= 0 || isNaN(rasio)) {
    return {
      kategori: 'Espresso',
      label: 'Espresso Standar',
      rasioRange: '1:1.6 – 1:2.5',
      deskripsi: 'Rasio standar espresso normale untuk profil rasa seimbang.',
      warna: 'var(--accent)',
      bgWarna: 'var(--accent-tint)',
      karakter: ['Seimbang', 'Sweetness optimal', 'Clarity baik'],
    }
  }

  if (rasio < 1.6) {
    return {
      kategori: 'Ristretto',
      label: 'Ristretto (Short Shot)',
      rasioRange: '1:1.0 – 1:1.5',
      deskripsi:
        'Ekstraksi pendek dan sangat pekat. Memaksimalkan sweetness dan aroma awal tanpa mengekstraksi senyawa pahit akhir.',
      warna: '#c26715',
      bgWarna: 'var(--accent-tint)',
      karakter: ['Body sangat tebal', 'Acidity terkonsentrasi', 'Aftertaste manis pekat'],
    }
  }

  if (rasio <= 2.5) {
    return {
      kategori: 'Espresso',
      label: 'Espresso (Normale)',
      rasioRange: '1:1.6 – 1:2.5',
      deskripsi:
        'Rasio emas ekstraksi espresso standar. Menghasilkan keseimbangan optimal antara manis, asam lembut, body, dan kejernihan rasa.',
      warna: '#10b981',
      bgWarna: 'var(--success-tint)',
      karakter: ['Keseimbangan optimal', 'Body medium-full', 'Crema halus & kaya'],
    }
  }

  return {
    kategori: 'Lungo',
    label: 'Lungo (Long Shot)',
    rasioRange: '1:2.6 – 1:3.5+',
    deskripsi:
      'Ekstraksi panjang dengan volume air lebih banyak. Menghasilkan rasa yang lebih ringan dengan ekstraksi komponen rasa yang lebih menyeluruh.',
    warna: '#2563eb',
    bgWarna: '#eff6ff',
    karakter: ['Body lebih ringan', 'Lebih banyak senyawa terlarut', 'Profil rasa terbuka'],
  }
}

