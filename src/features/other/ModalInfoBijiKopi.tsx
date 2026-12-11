import { Modal } from '../../components/Modal'
import { Button } from '../../components/ui'
import styles from './OtherPage.module.css'

interface ModalInfoBijiKopiProps {
  isOpen: boolean
  onClose: () => void
}

const DAFTAR_SPESIES = [
  {
    nama: 'Arabika (Coffea Arabica)',
    tag: 'Dataran Tinggi (>1.000 mdpl)',
    desc: 'Spesies paling populer untuk specialty coffee. Mengandung gula alami dan lipid dua kali lipat dibanding Robusta. Menghasilkan rasa kompleks: asam buah segar (acidity), manis lembut, aroma floral, dan kadar kafein lebih rendah (~1.2%).',
  },
  {
    nama: 'Robusta (Coffea Canephora)',
    tag: 'Dataran Rendah (200-800 mdpl)',
    desc: 'Tahan hama dengan kadar kafein tinggi (~2.2%). Menghasilkan body tebal, rasa earthy/nutty/cokelat pekat, dan krema espresso yang tebal serta tahan lama. Sangat cocok sebagai fondasi menu kopi susu gula aren.',
  },
  {
    nama: 'Liberika & Ekselsa',
    tag: 'Dataran Rendah - Gambut',
    desc: 'Ukuran biji lebih besar dengan bentuk asimetris. Memiliki aroma khas seperti nangka matang (jackfruit), rasa kayu manis aromatik, dan rasa manis buah tropis yang eksotis.',
  },
]

const DAFTAR_PROSES = [
  {
    nama: 'Washed / Wet Process (Basah)',
    desc: 'Kulit dan lendir buah kopi dibersihkan menggunakan air sebelum dijemur. Menghasilkan profil cangkir yang jernih (clean cup), keasaman buah cerah (bright acidity), dan menonjolkan karakter terroir asli biji kopi.',
  },
  {
    nama: 'Natural / Dry Process (Kering)',
    desc: 'Buah kopi utuh dijemur langsung di bawah terik matahari hingga kering. Biji menyerap gula dari daging buah selama proses jemur. Menghasilkan body tebal, rasa manis buah matang (fruity), aroma winey/berry pekat.',
  },
  {
    nama: 'Honey / Pulped Natural',
    desc: 'Kulit buah dikupas, namun lapisan lendir manis (mucilage) disisakan sebagian saat dijemur (Yellow, Red, atau Black Honey). Menghasilkan rasa manis madu yang seimbang, keasaman lembut, dan body sedang.',
  },
  {
    nama: 'Anaerobic / Extended Fermentation',
    desc: 'Fermentasi buah kopi di dalam tangki kedap udara (tanpa oksigen). Menghasilkan rasa unik, kompleks, aroma rempah harum, serta rasa buah tropis fermentasi yang sangat intens.',
  },
]

const DAFTAR_ROAST = [
  {
    nama: 'Light Roast (Cokelat Muda)',
    desc: 'Suhu sangrai rendah sebelum first crack usai. Menjaga asam buah alami dan origin notes. Terbaik untuk metode manual brew filter / pour over.',
  },
  {
    nama: 'Medium Roast (Cokelat Sedang)',
    desc: 'Titik keseimbangan rasa antara manis karamelisasi, keasaman segar, dan body. Paling fleksibel untuk espresso maupun manual brew.',
  },
  {
    nama: 'Dark Roast (Cokelat Tua)',
    desc: 'Berminyak di permukaan dengan aroma panggang kuat. Keasaman sangat rendah, rasa dominan cokelat pahit (dark chocolate), body tebal untuk espresso kopi susu.',
  },
]

export function ModalInfoBijiKopi({ isOpen, onClose }: ModalInfoBijiKopiProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} judul="Panduan Biji Kopi">
      <div className={styles.infoModalContent}>
        {/* Bagian 1: Spesies Kopi */}
        <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', margin: 'var(--space-1) 0 0 0' }}>
          Spesies & Varietas Kopi
        </h3>
        {DAFTAR_SPESIES.map((item, idx) => (
          <div key={idx} className={styles.infoCard}>
            <div className={styles.infoCardTitle}>
              <span>{item.nama}</span>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent)' }}>
              {item.tag}
            </span>
            <p className={styles.infoCardDesc}>{item.desc}</p>
          </div>
        ))}

        {/* Bagian 2: Proses Pascapanen */}
        <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', margin: 'var(--space-2) 0 0 0' }}>
          Proses Pascapanen (Processing)
        </h3>
        {DAFTAR_PROSES.map((item, idx) => (
          <div key={idx} className={styles.infoCard}>
            <div className={styles.infoCardTitle}>
              <span>{item.nama}</span>
            </div>
            <p className={styles.infoCardDesc}>{item.desc}</p>
          </div>
        ))}

        {/* Bagian 3: Tingkat Sangrai */}
        <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', margin: 'var(--space-2) 0 0 0' }}>
          Tingkat Sangrai (Roast Level)
        </h3>
        {DAFTAR_ROAST.map((item, idx) => (
          <div key={idx} className={styles.infoCard}>
            <div className={styles.infoCardTitle}>
              <span>{item.nama}</span>
            </div>
            <p className={styles.infoCardDesc}>{item.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-3)' }}>
        <Button varian="secondary" onClick={onClose}>
          Tutup
        </Button>
      </div>
    </Modal>
  )
}

