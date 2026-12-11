import { Modal } from '../../components/Modal'
import { Button } from '../../components/ui'
import styles from './OtherPage.module.css'

interface ModalInfoAlatSeduhProps {
  isOpen: boolean
  onClose: () => void
}

const DAFTAR_ALAT_SEDUH = [
  {
    nama: 'V60 (Hario V60 / Conical)',
    kategori: 'Pourover Drip Filter',
    desc: 'Bentuk kerucut 60° dengan alur spiral dalam dan lubang dasar tunggal besar. Menghasilkan seduhan dengan clarity tinggi, body ringan ke menengah, serta menonjolkan aroma dan keasaman buah (acidity) yang cerah.',
    tips: 'Gunakan grind size medium-fine, tuang air melingkar secara stabil dan bertahap (pulse pouring).',
  },
  {
    nama: 'Kalita Wave (Flat Bottom)',
    kategori: 'Flat-bed Drip Filter',
    desc: 'Dasar rata dengan filter bergelombang (wave) dan 3 lubang ekstraksi kecil. Aliran air teratur dan rata ke seluruh bubuk kopi, meminimalkan risiko channeling sehingga hasil seduhan sangat konsisten, manis optimal (sweetness), dan body seimbang.',
    tips: 'Ideal untuk barista pemula maupun profesional karena sangat pemaaf terhadap variasi teknik tuang.',
  },
  {
    nama: 'Origami Dripper',
    kategori: 'Multi-filter Dripper',
    desc: 'Terbuat dari keramik Minoware dengan 20 lekukan vertikal yang presisi. Fleksibel: dapat menggunakan kertas filter V60 (kerucut) untuk aliran cepat atau Kalita Wave (gelombang) untuk retensi rasa lebih tebal.',
    tips: 'Bagus untuk mengeksplorasi kopi proses anaerobik atau eksperimental berbunga cerah.',
  },
  {
    nama: 'AeroPress',
    kategori: 'Immersion & Pressure',
    desc: 'Menggabungkan perendaman total (immersion) dengan dorongan tekanan udara manual (plunger). Sangat portabel, waktu seduh cepat (1-2 menit), menghasilkan seduhan bersih, konsisten, dan minim rasa pahit.',
    tips: 'Coba metode Inverted (tabung dibalik) untuk kontrol perendaman yang lebih leluasa.',
  },
  {
    nama: 'French Press (Plunger)',
    kategori: 'Full Immersion Metal Filter',
    desc: 'Metode rendam penuh tanpa kertas penyaring, menggunakan filter jaring kawat baja. Minyak kopi alami (coffee oils) dan mikro-partikel tetap ada di dalam cangkir, memberikan mouthfeel dan body yang sangat tebal serta rasa kaya.',
    tips: 'Gunakan grind size kasar (coarse) dan diamkan 4 menit sebelum menekan plunger secara perlahan.',
  },
  {
    nama: 'Clever Dripper',
    kategori: 'Hybrid Immersion-Drip',
    desc: 'Dripper dengan katup otomatis di bagian dasar. Kopi diseduh dengan cara direndam (immersion) selama waktu tertentu, lalu diletakkan di atas server/cangkir untuk membuka katup dan meneteskan kopi bersih melalui filter kertas.',
    tips: 'Paling konsisten dan mudah diulang tanpa perlu teko leher angsa (gooseneck kettle).',
  },
]

export function ModalInfoAlatSeduh({ isOpen, onClose }: ModalInfoAlatSeduhProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} judul="Panduan Alat Seduh">
      <div className={styles.infoModalContent}>
        {DAFTAR_ALAT_SEDUH.map((item, idx) => (
          <div key={idx} className={styles.infoCard}>
            <div className={styles.infoCardTitle}>
              <span>{item.nama}</span>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent)' }}>
              {item.kategori}
            </span>
            <p className={styles.infoCardDesc}>{item.desc}</p>
            <p style={{ fontSize: '11px', color: 'var(--text)', margin: '4px 0 0 0', fontStyle: 'italic', background: 'var(--surface)', padding: '6px 10px', borderRadius: 'var(--radius-sm)' }}>
              <strong>Tips:</strong> {item.tips}
            </p>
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

