import { useState, useRef, useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useSearchParams } from 'react-router'
import {
  UserIcon,
  CoffeeIcon,
  FadersIcon,
  DownloadSimpleIcon,
  UploadSimpleIcon,
  TrashIcon,
  SunIcon,
  MoonIcon,
  CaretRightIcon,
  ArrowLeftIcon,
  PlusIcon,
  PencilSimpleIcon,
  CheckIcon,
  CircleHalfIcon,
  CaretDownIcon,
  CaretUpIcon,
  SparkleIcon,
  InfoIcon,
  FunnelIcon,
  CoffeeBeanIcon,
  QuestionIcon,
  CompassIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { Barista, Beans, Grinder, Mesin, MetodeBrew } from '../../db/types'
import { Button, Badge, Input } from '../../components/ui'
import { Modal } from '../../components/Modal'
import { useDialog } from '../../components/dialog'
import { useTema } from '../../lib/temaContext'
import {
  bacaBaristaAktifId,
  simpanBaristaAktifId,
  bacaMesinAktifId,
  simpanMesinAktifId,
  bacaGrinderAktifId,
  simpanGrinderAktifId,
  bacaBeansAktifId,
  simpanBeansAktifId,
  bacaMetodeAktifId,
  simpanMetodeAktifId,
  KEY_BARISTA,
  KEY_MESIN,
  KEY_GRINDER,
  KEY_BEANS,
  KEY_METODE,
} from '../../lib/masterAktif'
import {
  exportDatabaseKeJSON,
  importDatabaseDariJSON,
  bacaTanggalBackupTerakhir,
} from '../../lib/backup'
import { AboutSubview } from './AboutSubview'
import { BrewCompassSubview } from './BrewCompassSubview'
import type { CompassMode } from './brewCompassData'
import { BaristaModal } from '../data/BaristaModal'
import { MesinModal } from '../data/MesinModal'
import { GrinderModal } from '../data/GrinderModal'
import { BeansModal } from '../data/BeansModal'
import { MetodeBrewModal } from '../data/MetodeBrewModal'
import { ModalInfoAlatSeduh } from './ModalInfoAlatSeduh'
import { ModalInfoBijiKopi } from './ModalInfoBijiKopi'
import { LocalProfileCard } from './LocalProfileCard'
import { EmptyState } from '../../components/EmptyState'
import styles from './OtherPage.module.css'

type SubViewType = null | 'barista' | 'mesin' | 'grinder' | 'beans' | 'metode' | 'brew-compass' | 'about'

interface OtherPageProps {
  initialView?: SubViewType
}

export function OtherPage({ initialView = null }: OtherPageProps = {}) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const dialog = useDialog()
  const { tema, setTema } = useTema()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [activeView, setActiveView] = useState<SubViewType>(initialView)
  const [baristaAktifId, setBaristaAktifId] = useState<string | null>(bacaBaristaAktifId)
  const [mesinAktifId, setMesinAktifId] = useState<string | null>(bacaMesinAktifId)
  const [grinderAktifId, setGrinderAktifId] = useState<string | null>(bacaGrinderAktifId)
  const [beansAktifId, setBeansAktifId] = useState<string | null>(bacaBeansAktifId)
  const [metodeAktifId, setMetodeAktifId] = useState<string | null>(bacaMetodeAktifId)

  const [modalInfoMetodeOpen, setModalInfoMetodeOpen] = useState(false)
  const [modalInfoBeansOpen, setModalInfoBeansOpen] = useState(false)

  // Modals state for items
  const [modalBaristaOpen, setModalBaristaOpen] = useState(false)
  const [editBarista, setEditBarista] = useState<Barista | null>(null)

  const [modalMesinOpen, setModalMesinOpen] = useState(false)
  const [editMesin, setEditMesin] = useState<Mesin | null>(null)

  const [modalGrinderOpen, setModalGrinderOpen] = useState(false)
  const [editGrinder, setEditGrinder] = useState<Grinder | null>(null)

  const [modalBeansOpen, setModalBeansOpen] = useState(false)
  const [editBeans, setEditBeans] = useState<Beans | null>(null)

  const [modalMetodeOpen, setModalMetodeOpen] = useState(false)
  const [editMetode, setEditMetode] = useState<MetodeBrew | null>(null)

  // Pengosongan / Hapus Database State
  const [isHapusCollapsed, setIsHapusCollapsed] = useState(true)
  const [modalConfirmHapusOpen, setModalConfirmHapusOpen] = useState(false)
  const [inputKonfirmasiHapus, setInputKonfirmasiHapus] = useState('')

  // Live queries
  const baristas = useLiveQuery(() => db.barista.toArray())
  const mesins = useLiveQuery(() => db.mesin.toArray())
  const journalCount = useLiveQuery(() => db.coffeeJournal.count())
  const grinders = useLiveQuery(() => db.grinder.toArray())
  const beansList = useLiveQuery(() => db.beans.toArray())
  const metodeList = useLiveQuery(() => db.metodeBrew.toArray())
  const recipesList = useLiveQuery(() => db.teknikBrew.toArray())

  const baristaAktif = baristas?.find((b) => b.id === baristaAktifId)
  const beansAktifCount = beansList?.filter((b) => b.status === 'aktif').length || 0
  const lastBackupDate = bacaTanggalBackupTerakhir()

  useEffect(() => {
    // Tandai jika dummy bawaan sudah tidak ada di IndexedDB agar tidak di-restore dari cloud
    db.mesin.toArray().then((list) => {
      if (!list.some((m) => m.nama.trim().toLowerCase() === 'la marzocco linea mini')) {
        localStorage.setItem('gb-dummy-deleted-mesin', 'true')
      }
    })
    db.grinder.toArray().then((list) => {
      if (!list.some((g) => g.nama.trim().toLowerCase() === 'mahlkönig ek43')) {
        localStorage.setItem('gb-dummy-deleted-grinder', 'true')
      }
    })
    db.beans.toArray().then((list) => {
      if (!list.some((b) => b.nama.trim().toLowerCase() === 'house blend (gayo x mandheling)')) {
        localStorage.setItem('gb-deleted-dummy-beans', 'true')
      }
    })
  }, [])

  // Handle Aktif Selections
  const handlePilihBaristaAktif = (id: string) => {
    simpanBaristaAktifId(id)
    setBaristaAktifId(id)
    dialog.toast.info('Barista aktif berhasil diubah')
  }

  const handlePilihMesinAktif = (id: string) => {
    simpanMesinAktifId(id)
    setMesinAktifId(id)
    dialog.toast.info('Mesin espresso aktif berhasil diubah')
  }

  const handlePilihGrinderAktif = (id: string) => {
    simpanGrinderAktifId(id)
    setGrinderAktifId(id)
    dialog.toast.info('Grinder aktif berhasil diubah')
  }

  const handlePilihBeansAktif = (id: string) => {
    simpanBeansAktifId(id)
    setBeansAktifId(id)
    dialog.toast.info('Biji kopi aktif berhasil diubah')
  }

  const handlePilihMetodeAktif = (id: string) => {
    simpanMetodeAktifId(id)
    setMetodeAktifId(id)
    dialog.toast.info('Alat seduh aktif berhasil diubah')
  }

  const handleDeleteBarista = async (b: Barista) => {
    const usageCount = await db.ekstraksi.where('baristaId').equals(b.id).count()
    if (usageCount > 0) {
      await dialog.alert({
        title: 'Tidak Bisa Dihapus',
        pesan: `Barista "${b.nama}" sudah dipakai di ${usageCount} data dial-in. Data master yang memiliki riwayat tidak dapat dihapus.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Barista',
      pesan: `Hapus barista "${b.nama}" secara permanen?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      varian: 'danger',
    })
    if (confirmed) {
      await db.barista.delete(b.id)
      if (baristaAktifId === b.id) {
        setBaristaAktifId(null)
      }
      dialog.toast.success(`Barista "${b.nama}" berhasil dihapus`)
    }
  }

  const handleDeleteMesin = async (m: Mesin) => {
    const usageCount = await db.ekstraksi.where('mesinId').equals(m.id).count()
    if (usageCount > 0) {
      await dialog.alert({
        title: 'Tidak Bisa Dihapus',
        pesan: `Mesin "${m.nama}" sudah dipakai di ${usageCount} data dial-in espresso. Data master yang memiliki riwayat seduh tidak dapat dihapus agar catatan tetap valid.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Mesin',
      pesan: `Hapus mesin espresso "${m.nama}"?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      varian: 'danger',
    })
    if (confirmed) {
      if (m.nama.trim().toLowerCase() === 'la marzocco linea mini') {
        localStorage.setItem('gb-dummy-deleted-mesin', 'true')
      }
      await db.mesin.delete(m.id)
      if (mesinAktifId === m.id) {
        setMesinAktifId(null)
      }
      dialog.toast.success(`Mesin "${m.nama}" berhasil dihapus`)
    }
  }

  const handleDeleteGrinder = async (g: Grinder) => {
    // PENTING: grinderId bukan index di ekstraksi maupun teknikBrew, WAJIB gunakan filter()
    const [espressoCount, pouringCount] = await Promise.all([
      db.ekstraksi.filter((s) => s.grinderId === g.id).count(),
      db.teknikBrew.filter((t) => t.grinderId === g.id).count(),
    ])
    const totalUsage = espressoCount + pouringCount
    if (totalUsage > 0) {
      const details: string[] = []
      if (espressoCount > 0) details.push(`${espressoCount} data dial-in espresso`)
      if (pouringCount > 0) details.push(`${pouringCount} data pouring`)
      await dialog.alert({
        title: 'Tidak Bisa Dihapus',
        pesan: `Grinder "${g.nama}" sudah dipakai di ${details.join(' dan ')}. Data master yang memiliki riwayat seduh tidak dapat dihapus.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Grinder',
      pesan: `Hapus data grinder "${g.nama}"?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      varian: 'danger',
    })
    if (confirmed) {
      if (g.nama.trim().toLowerCase() === 'mahlkönig ek43') {
        localStorage.setItem('gb-dummy-deleted-grinder', 'true')
      }
      await db.grinder.delete(g.id)
      if (grinderAktifId === g.id) {
        setGrinderAktifId(null)
      }
      dialog.toast.success(`Grinder "${g.nama}" berhasil dihapus`)
    }
  }

  const handleDeleteBeans = async (b: Beans) => {
    const usageCount = await db.ekstraksi.where('beansId').equals(b.id).count()
    if (usageCount > 0) {
      await dialog.alert({
        title: 'Tidak Bisa Dihapus',
        pesan: `Biji kopi "${b.nama}" sudah dipakai di ${usageCount} data dial-in. Data master yang memiliki riwayat tidak dapat dihapus. Anda dapat menandainya sebagai "Habis".`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Biji Kopi',
      pesan: `Hapus data beans "${b.nama}"?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      varian: 'danger',
    })
    if (confirmed) {
      if (b.nama.trim().toLowerCase() === 'house blend (gayo x mandheling)') {
        localStorage.setItem('gb-deleted-dummy-beans', 'true')
      }
      await db.beans.delete(b.id)
      if (beansAktifId === b.id) {
        setBeansAktifId(null)
      }
      dialog.toast.success(`Beans "${b.nama}" berhasil dihapus`)
    }
  }

  // Handle Alat Seduh (Metode Brew) Deletion
  const handleDeleteMetode = async (m: MetodeBrew) => {
    const usageCount = await db.teknikBrew.filter((t) => t.metodeId === m.id).count()
    if (usageCount > 0) {
      await dialog.alert({
        title: 'Tidak Bisa Dihapus',
        pesan: `Alat seduh "${m.nama}" sedang dipakai di ${usageCount} catatan resep pouring. Ubah atau hapus resep tersebut terlebih dahulu sebelum menghapus metode ini.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Alat Seduh',
      pesan: `Hapus alat seduh "${m.nama}" dari daftar?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      varian: 'danger',
    })
    if (confirmed) {
      await db.metodeBrew.delete(m.id)
      if (metodeAktifId === m.id) {
        setMetodeAktifId(null)
      }
      dialog.toast.success(`Alat seduh "${m.nama}" berhasil dihapus`)
    }
  }

  // Backup & Restore
  const handleExport = async () => {
    try {
      const res = await exportDatabaseKeJSON()
      dialog.toast.success(`Cadangan ${res.fileName} siap disimpan`)
    } catch (err) {
      console.error(err)
      await dialog.alert({
        title: 'Gagal Cadangkan Data',
        pesan: 'Terjadi kendala saat mengekspor database JSON.',
        varian: 'danger',
      })
    }
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const confirmed = await dialog.confirm({
      title: 'Pulihkan Data',
      pesan: 'Seluruh data di perangkat akan diperbarui dengan data cadangan ini. Lanjutkan?',
      confirmText: 'Pulihkan',
      cancelText: 'Batal',
      varian: 'warning',
    })

    if (!confirmed) {
      e.target.value = ''
      return
    }

    try {
      const total = await importDatabaseDariJSON(file)
      setBaristaAktifId(bacaBaristaAktifId())
      dialog.toast.success(`Berhasil memulihkan ${total} item data & pengaturan!`)
      e.target.value = ''
    } catch (err: unknown) {
      console.error(err)
      const msg =
        err instanceof Error
          ? err.message
          : 'Pastikan file JSON sesuai format cadangan GLITCH BREW.'
      await dialog.alert({
        title: 'Gagal Memulihkan',
        pesan: msg,
        varian: 'danger',
      })
      e.target.value = ''
    }
  }

  // Database Reset / Clear dengan pengetikan konfirmasi "HAPUS"
  const handleExecuteHapusData = async () => {
    if (inputKonfirmasiHapus.trim().toUpperCase() !== 'HAPUS') return
    try {
      await db.transaction(
        'rw',
        [
          db.barista,
          db.mesin,
          db.grinder,
          db.beans,
          db.ekstraksi,
          db.metodeBrew,
          db.teknikBrew,
          db.resepMenu,
          db.coffeeJournal,
        ],
        async () => {
          await Promise.all([
            db.barista.clear(),
            db.mesin.clear(),
            db.grinder.clear(),
            db.beans.clear(),
            db.ekstraksi.clear(),
            db.metodeBrew.clear(),
            db.teknikBrew.clear(),
            db.resepMenu.clear(),
            db.coffeeJournal.clear(),
          ])
        },
      )

      // Bersihkan preferensi master aktif & catatan terkait data lokal
      const keysToRemove = [
        KEY_BARISTA,
        KEY_MESIN,
        KEY_GRINDER,
        KEY_BEANS,
        KEY_METODE,
        'gb_barista_aktif_id',
        'gb-panduan-ekstraksi',
      ]
      keysToRemove.forEach((key) => {
        try {
          localStorage.removeItem(key)
        } catch {}
      })
      try {
        sessionStorage.removeItem('gb-resep-active-category')
      } catch {}

      setBaristaAktifId(null)
      setMesinAktifId(null)
      setGrinderAktifId(null)
      setBeansAktifId(null)
      setMetodeAktifId(null)

      dialog.toast.success('Seluruh data aplikasi berhasil dihapus')
      setInputKonfirmasiHapus('')
      setModalConfirmHapusOpen(false)
      setIsHapusCollapsed(true)
    } catch (err) {
      console.error(err)
      dialog.toast.error('Gagal menghapus seluruh data aplikasi')
    }
  }

  // ==========================================
  // SUBVIEW 1: Barista Management
  // ==========================================
  if (activeView === 'barista') {
    return (
      <div className={styles.container}>
        <header className={styles.subviewHeader}>
          <div className={styles.subviewLeft}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setActiveView(null)}
              aria-label="Kembali ke Other"
            >
              <ArrowLeftIcon size={20} weight="bold" />
            </button>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Barista</h1>
              <p className={styles.subtitle}>{baristas?.length || 0} barista terdaftar</p>
            </div>
          </div>
          {baristas && baristas.length > 0 && (
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditBarista(null)
                setModalBaristaOpen(true)
              }}
            >
              <PlusIcon size={16} weight="bold" />
              <span>Tambah</span>
            </Button>
          )}
        </header>

        {!baristas || baristas.length === 0 ? (
          <EmptyState
            icon={UserIcon}
            title="Belum Ada Barista"
            description="Daftarkan barista tim untuk mencatat siapa yang melakukan dial-in."
            actionLabel="Tambah"
            actionIcon={PlusIcon}
            onAction={() => {
              setEditBarista(null)
              setModalBaristaOpen(true)
            }}
          />
        ) : (
          <div className={styles.subviewList}>
            {baristas.map((b) => {
              const isAktif = b.id === baristaAktifId
              return (
                <div key={b.id} className={`${styles.subviewItem} ${isAktif ? styles.subviewItemActive : ''}`}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemHeaderRow}>
                      <h2 className={styles.itemName}>{b.nama}</h2>
                      {isAktif && <Badge sukses>Aktif</Badge>}
                    </div>
                    <span className={styles.itemMeta}>
                      {isAktif ? 'Barista yang saat ini sedang bertugas' : 'Ketuk centang untuk jadikan aktif'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${isAktif ? styles.actionIconBtnActive : ''}`}
                      onClick={() => handlePilihBaristaAktif(b.id)}
                      title={isAktif ? 'Barista aktif saat ini' : 'Pilih sebagai barista aktif'}
                    >
                      <CheckIcon size={18} weight={isAktif ? 'bold' : 'regular'} />
                    </button>
                    <button
                      type="button"
                      className={styles.actionIconBtn}
                      onClick={() => {
                        setEditBarista(b)
                        setModalBaristaOpen(true)
                      }}
                      title="Edit barista"
                    >
                      <PencilSimpleIcon size={17} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${styles.actionIconBtnDanger}`}
                      onClick={() => handleDeleteBarista(b)}
                      title="Hapus barista"
                    >
                      <TrashIcon size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {modalBaristaOpen && (
          <BaristaModal
            isOpen={modalBaristaOpen}
            onClose={() => setModalBaristaOpen(false)}
            itemToEdit={editBarista}
          />
        )}
      </div>
    )
  }

  // ==========================================
  // SUBVIEW 2: Mesin Espresso
  // ==========================================
  if (activeView === 'mesin') {
    return (
      <div className={styles.container}>
        <header className={styles.subviewHeader}>
          <div className={styles.subviewLeft}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setActiveView(null)}
              aria-label="Kembali ke Other"
            >
              <ArrowLeftIcon size={20} weight="bold" />
            </button>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Mesin Espresso</h1>
              <p className={styles.subtitle}>{mesins?.length || 0} mesin terdaftar</p>
            </div>
          </div>
          {mesins && mesins.length > 0 && (
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditMesin(null)
                setModalMesinOpen(true)
              }}
            >
              <PlusIcon size={16} weight="bold" />
              <span>Tambah</span>
            </Button>
          )}
        </header>

        {!mesins || mesins.length === 0 ? (
          <EmptyState
            icon={CoffeeIcon}
            title="Belum Ada Mesin"
            description="Daftarkan mesin espresso yang digunakan di bar beserta suhu acuan."
            actionLabel="Tambah"
            actionIcon={PlusIcon}
            onAction={() => {
              setEditMesin(null)
              setModalMesinOpen(true)
            }}
          />
        ) : (
          <div className={styles.subviewList}>
            {mesins.map((m) => {
              const isAktif = m.id === mesinAktifId
              return (
                <div key={m.id} className={`${styles.subviewItem} ${isAktif ? styles.subviewItemActive : ''}`}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemHeaderRow}>
                      <h2 className={styles.itemName}>{m.nama}</h2>
                      {isAktif && <Badge sukses>Aktif</Badge>}
                    </div>
                    <span className={styles.itemMeta}>
                      {isAktif ? 'Mesin default dial-in saat ini • ' : ''}
                      {m.suhuDefault ? `Suhu default: ${m.suhuDefault}°C` : 'Suhu belum diatur'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${isAktif ? styles.actionIconBtnActive : ''}`}
                      onClick={() => handlePilihMesinAktif(m.id)}
                      title={isAktif ? 'Mesin aktif saat ini' : 'Pilih sebagai mesin aktif'}
                    >
                      <CheckIcon size={18} weight={isAktif ? 'bold' : 'regular'} />
                    </button>
                    <button
                      type="button"
                      className={styles.actionIconBtn}
                      onClick={() => {
                        setEditMesin(m)
                        setModalMesinOpen(true)
                      }}
                      title="Edit mesin"
                    >
                      <PencilSimpleIcon size={17} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${styles.actionIconBtnDanger}`}
                      onClick={() => handleDeleteMesin(m)}
                      title="Hapus mesin"
                    >
                      <TrashIcon size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {modalMesinOpen && (
          <MesinModal
            isOpen={modalMesinOpen}
            onClose={() => setModalMesinOpen(false)}
            itemToEdit={editMesin}
          />
        )}
      </div>
    )
  }

  // ==========================================
  // SUBVIEW 3: Grinder
  // ==========================================
  if (activeView === 'grinder') {
    return (
      <div className={styles.container}>
        <header className={styles.subviewHeader}>
          <div className={styles.subviewLeft}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setActiveView(null)}
              aria-label="Kembali ke Other"
            >
              <ArrowLeftIcon size={20} weight="bold" />
            </button>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Grinder</h1>
              <p className={styles.subtitle}>{grinders?.length || 0} grinder terdaftar</p>
            </div>
          </div>
          {grinders && grinders.length > 0 && (
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditGrinder(null)
                setModalGrinderOpen(true)
              }}
            >
              <PlusIcon size={16} weight="bold" />
              <span>Tambah</span>
            </Button>
          )}
        </header>

        {!grinders || grinders.length === 0 ? (
          <EmptyState
            icon={FadersIcon}
            title="Belum Ada Grinder"
            description="Daftarkan grinder espresso atau manual brew beserta catatan skala klik."
            actionLabel="Tambah"
            actionIcon={PlusIcon}
            onAction={() => {
              setEditGrinder(null)
              setModalGrinderOpen(true)
            }}
          />
        ) : (
          <div className={styles.subviewList}>
            {grinders.map((g) => {
              const isAktif = g.id === grinderAktifId
              return (
                <div key={g.id} className={`${styles.subviewItem} ${isAktif ? styles.subviewItemActive : ''}`}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemHeaderRow}>
                      <h2 className={styles.itemName}>{g.nama}</h2>
                      {isAktif && <Badge sukses>Aktif</Badge>}
                    </div>
                    <span className={styles.itemMeta}>
                      {isAktif ? 'Grinder default dial-in saat ini • ' : ''}
                      {g.catatanSkala || 'Skala gilingan standar'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${isAktif ? styles.actionIconBtnActive : ''}`}
                      onClick={() => handlePilihGrinderAktif(g.id)}
                      title={isAktif ? 'Grinder aktif saat ini' : 'Pilih sebagai grinder aktif'}
                    >
                      <CheckIcon size={18} weight={isAktif ? 'bold' : 'regular'} />
                    </button>
                    <button
                      type="button"
                      className={styles.actionIconBtn}
                      onClick={() => {
                        setEditGrinder(g)
                        setModalGrinderOpen(true)
                      }}
                      title="Edit grinder"
                    >
                      <PencilSimpleIcon size={17} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${styles.actionIconBtnDanger}`}
                      onClick={() => handleDeleteGrinder(g)}
                      title="Hapus grinder"
                    >
                      <TrashIcon size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {modalGrinderOpen && (
          <GrinderModal
            isOpen={modalGrinderOpen}
            onClose={() => setModalGrinderOpen(false)}
            itemToEdit={editGrinder}
          />
        )}
      </div>
    )
  }

  // ==========================================
  // SUBVIEW 4: Biji Kopi (Beans)
  // ==========================================
  if (activeView === 'beans') {
    return (
      <div className={styles.container}>
        <header className={styles.subviewHeader}>
          <div className={styles.subviewLeft}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setActiveView(null)}
              aria-label="Kembali ke Other"
            >
              <ArrowLeftIcon size={20} weight="bold" />
            </button>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Biji Kopi</h1>
              <p className={styles.subtitle}>{beansList?.length || 0} varian ({beansAktifCount} aktif)</p>
            </div>
          </div>
          <div className={styles.subviewHeaderRight}>
            <button
              type="button"
              className={styles.helpIconBtn}
              onClick={() => setModalInfoBeansOpen(true)}
              title="Informasi Jenis Biji Kopi"
              aria-label="Informasi Jenis Biji Kopi"
            >
              <QuestionIcon size={20} weight="bold" />
            </button>
            {beansList && (
              <Button
                varian="primary"
                ukuran="small"
                onClick={() => {
                  setEditBeans(null)
                  setModalBeansOpen(true)
                }}
              >
                <PlusIcon size={16} weight="bold" />
                <span>Tambah</span>
              </Button>
            )}
          </div>
        </header>

        {!beansList || beansList.length === 0 ? (
          <EmptyState
            icon={CoffeeBeanIcon}
            title="Belum Ada Biji Kopi"
            description="Tambahkan varian beans, nama roastery, dan tanggal roasting untuk dial-in."
            actionLabel="Tambah"
            actionIcon={PlusIcon}
            onAction={() => {
              setEditBeans(null)
              setModalBeansOpen(true)
            }}
          />
        ) : (
          <div className={styles.subviewList}>
            {beansList.map((b) => {
              const isAktif = b.id === beansAktifId
              return (
                <div key={b.id} className={`${styles.subviewItem} ${isAktif ? styles.subviewItemActive : ''}`}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemHeaderRow}>
                      <h2 className={styles.itemName}>{b.nama}</h2>
                      {isAktif ? (
                        <Badge sukses>Aktif</Badge>
                      ) : (
                        b.status === 'habis' && <Badge>Habis</Badge>
                      )}
                    </div>
                    <span className={styles.itemMeta}>
                      {isAktif ? 'Beans default dial-in saat ini • ' : ''}
                      {b.roastery ? `${b.roastery} • ` : ''}
                      {b.roastLevel || 'Roast'}
                      {b.tanggalRoast ? ` • Roast ${b.tanggalRoast}` : b.tanggalBeli ? ` • Beli ${b.tanggalBeli}` : ''}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${isAktif ? styles.actionIconBtnActive : ''}`}
                      onClick={() => handlePilihBeansAktif(b.id)}
                      title={isAktif ? 'Beans aktif dial-in saat ini' : 'Pilih sebagai beans aktif dial-in'}
                    >
                      <CheckIcon size={18} weight={isAktif ? 'bold' : 'regular'} />
                    </button>
                    <button
                      type="button"
                      className={styles.actionIconBtn}
                      onClick={() => {
                        setEditBeans(b)
                        setModalBeansOpen(true)
                      }}
                      title="Edit beans"
                    >
                      <PencilSimpleIcon size={17} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${styles.actionIconBtnDanger}`}
                      onClick={() => handleDeleteBeans(b)}
                      title="Hapus beans"
                    >
                      <TrashIcon size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {modalBeansOpen && (
          <BeansModal
            isOpen={modalBeansOpen}
            onClose={() => setModalBeansOpen(false)}
            itemToEdit={editBeans}
          />
        )}

        {modalInfoBeansOpen && (
          <ModalInfoBijiKopi
            isOpen={modalInfoBeansOpen}
            onClose={() => setModalInfoBeansOpen(false)}
          />
        )}
      </div>
    )
  }

  // ==========================================
  // SUBVIEW 5: Alat Seduh (Metode Brew)
  // ==========================================
  if (activeView === 'metode') {
    return (
      <div className={styles.container}>
        <header className={styles.subviewHeader}>
          <div className={styles.subviewLeft}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setActiveView(null)}
              aria-label="Kembali ke Other"
            >
              <ArrowLeftIcon size={20} weight="bold" />
            </button>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Alat Seduh</h1>
              <p className={styles.subtitle}>{metodeList?.length || 0} metode terdaftar</p>
            </div>
          </div>
          <div className={styles.subviewHeaderRight}>
            <button
              type="button"
              className={styles.helpIconBtn}
              onClick={() => setModalInfoMetodeOpen(true)}
              title="Informasi Alat Seduh"
              aria-label="Informasi Alat Seduh"
            >
              <QuestionIcon size={20} weight="bold" />
            </button>
            {metodeList && (
              <Button
                varian="primary"
                ukuran="small"
                onClick={() => {
                  setEditMetode(null)
                  setModalMetodeOpen(true)
                }}
              >
                <PlusIcon size={16} weight="bold" />
                <span>Tambah</span>
              </Button>
            )}
          </div>
        </header>

        {!metodeList || metodeList.length === 0 ? (
          <EmptyState
            icon={FunnelIcon}
            title="Belum Ada Alat Seduh"
            description="Tambahkan metode atau alat seduh manual brew (V60, Kalita Wave, Origami, AeroPress, dll)."
            actionLabel="Tambah"
            actionIcon={PlusIcon}
            onAction={() => {
              setEditMetode(null)
              setModalMetodeOpen(true)
            }}
          />
        ) : (
          <div className={styles.subviewList}>
            {metodeList.map((m) => {
              const recipeCount = recipesList?.filter((r) => r.metodeId === m.id).length || 0
              const isAktif = m.id === metodeAktifId
              return (
                <div key={m.id} className={`${styles.subviewItem} ${isAktif ? styles.subviewItemActive : ''}`}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemHeaderRow}>
                      <h2 className={styles.itemName}>{m.nama}</h2>
                      {isAktif && <Badge sukses>Aktif</Badge>}
                      {recipeCount > 0 ? (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--accent-tint, rgba(217, 119, 6, 0.12))',
                            color: 'var(--accent)',
                          }}
                        >
                          {recipeCount} resep
                        </span>
                      ) : (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Belum dipakai</span>
                      )}
                    </div>
                    <span className={styles.itemMeta}>
                      {isAktif ? 'Alat seduh default saat ini • ' : ''}
                      {m.bawaan ? 'Alat seduh standar' : 'Kustom barista'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${isAktif ? styles.actionIconBtnActive : ''}`}
                      onClick={() => handlePilihMetodeAktif(m.id)}
                      title={isAktif ? 'Alat seduh aktif saat ini' : 'Pilih sebagai alat seduh aktif'}
                    >
                      <CheckIcon size={18} weight={isAktif ? 'bold' : 'regular'} />
                    </button>
                    <button
                      type="button"
                      className={styles.actionIconBtn}
                      onClick={() => {
                        setEditMetode(m)
                        setModalMetodeOpen(true)
                      }}
                      title="Edit alat seduh"
                      aria-label={`Edit ${m.nama}`}
                    >
                      <PencilSimpleIcon size={17} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionIconBtn} ${styles.actionIconBtnDanger}`}
                      onClick={() => handleDeleteMetode(m)}
                      title="Hapus alat seduh"
                      aria-label={`Hapus ${m.nama}`}
                    >
                      <TrashIcon size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {modalMetodeOpen && (
          <MetodeBrewModal
            isOpen={modalMetodeOpen}
            onClose={() => setModalMetodeOpen(false)}
            itemToEdit={editMetode}
          />
        )}

        {modalInfoMetodeOpen && (
          <ModalInfoAlatSeduh
            isOpen={modalInfoMetodeOpen}
            onClose={() => setModalInfoMetodeOpen(false)}
          />
        )}
      </div>
    )
  }

  // ==========================================
  // SUBVIEW: Brew Compass (Manual Brew & Espresso)
  // ==========================================
  if (activeView === 'brew-compass') {
    const modeParam = searchParams.get('mode')
    const initialCompassMode: CompassMode = modeParam === 'espresso' ? 'espresso' : 'brew'
    return (
      <BrewCompassSubview
        initialMode={initialCompassMode}
        onBack={() => {
          if (initialView === 'brew-compass') {
            navigate(-1)
          } else {
            setActiveView(null)
          }
        }}
      />
    )
  }

  // ==========================================
  // SUBVIEW: Tentang Aplikasi (Glitch Coffee)
  // ==========================================
  if (activeView === 'about') {
    return <AboutSubview onBack={() => setActiveView(null)} />
  }

  // ==========================================
  // MAIN OTHER PAGE: Unified Grouped Listview
  // ==========================================
  return (
    <div className={styles.container}>
      {/* Header Utama */}
      <header className={styles.topBar}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Other</h1>
          <p className={styles.subtitle}>Data bar & pengaturan sistem</p>
        </div>
      </header>

      {/* Hidden File Input for JSON restore */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json,text/plain,application/octet-stream,*/*"
        style={{ display: 'none' }}
        onChange={handleImportFile}
      />

      {/* GRUP 1: PROFIL LOKAL (Paling Atas) */}
      <section className={styles.groupSection} aria-label="Profil Aplikasi">
        <LocalProfileCard />
      </section>

      {/* GRUP 2: PROFIL & BARISTA */}
      <section className={styles.groupSection} aria-label="Profil dan Barista">
        <h2 className={styles.groupLabel}>Profil</h2>
        <div className={styles.groupCard}>
          {/* Menu: Barista (1 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => setActiveView('barista')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <UserIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Barista</span>
                <span className={styles.menuSubtitle}>
                  {baristas ? `${baristas.length} terdaftar • Aktif: ${baristaAktif?.nama || '-'}` : 'Memuat data…'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>
        </div>
      </section>

      {/* GRUP 2: ALAT & KOPI */}
      <section className={styles.groupSection} aria-label="Peralatan dan Biji Kopi">
        <h2 className={styles.groupLabel}>Alat & Bahan</h2>
        <div className={styles.groupCard}>
          {/* Menu 3: Mesin Espresso (2 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => setActiveView('mesin')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <CoffeeIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Mesin Espresso</span>
                <span className={styles.menuSubtitle}>
                  {mesins ? `${mesins.length} mesin terdaftar` : 'Memuat data…'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu 4: Grinder (1 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => setActiveView('grinder')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <FadersIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Grinder</span>
                <span className={styles.menuSubtitle}>
                  {grinders ? `${grinders.length} gilingan terdaftar` : 'Memuat data…'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu 5: Biji Kopi (2 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => setActiveView('beans')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <CoffeeBeanIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Biji Kopi</span>
                <span className={styles.menuSubtitle}>
                  {beansList ? `${beansList.length} varian (${beansAktifCount} aktif)` : 'Memuat data…'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu: Alat Seduh (2 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => setActiveView('metode')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <FunnelIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Alat Seduh</span>
                <span className={styles.menuSubtitle}>
                  {metodeList ? `${metodeList.length} metode terdaftar` : 'Memuat data…'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu: Beans Journal */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => navigate('/journal')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <CoffeeBeanIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Beans Journal</span>
                <span className={styles.menuSubtitle}>
                  {journalCount ? `${journalCount} bungkus kopi di etalase` : 'Rak etalase koleksi bungkus kopi'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu: Brew Compass */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => navigate('/other/compass')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <CompassIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Brew Compass</span>
                <span className={styles.menuSubtitle}>Kalibrasi rasa Manual Brew & Espresso</span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>
        </div>
      </section>

      {/* GRUP 3: DATABASE */}
      <section className={styles.groupSection} aria-label="Cadangan dan Pemulihan Data">
        <h2 className={styles.groupLabel}>Database</h2>
        <div className={styles.groupCard}>
          {/* Menu 6: Cadangkan Data (2 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={handleExport}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <DownloadSimpleIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Cadangkan Data</span>
                <span className={styles.menuSubtitle}>
                  {lastBackupDate ? `Terakhir: ${lastBackupDate}` : 'Ekspor database ke file JSON'}
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu 7: Pulihkan Data (2 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <UploadSimpleIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Pulihkan Data</span>
                <span className={styles.menuSubtitle}>Impor cadangan data dari file JSON</span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu 8: Hapus Data (Collapsible & Terlindungi) */}
          <div className={styles.collapsibleDangerWrapper}>
            <button
              type="button"
              className={styles.menuRow}
              onClick={() => setIsHapusCollapsed((prev) => !prev)}
              aria-expanded={!isHapusCollapsed}
            >
              <div className={styles.menuLeft}>
                <div className={`${styles.menuIconCircle} ${styles.iconDanger}`}>
                  <TrashIcon size={20} weight="bold" />
                </div>
                <div className={styles.menuText}>
                  <span className={styles.menuTitle}>Hapus Data</span>
                  <span className={styles.menuSubtitle}>
                    {isHapusCollapsed ? 'Buka opsi pengosongan data (terkunci)' : 'Tutup opsi pengosongan data'}
                  </span>
                </div>
              </div>
              <div className={styles.menuRight}>
                {isHapusCollapsed ? (
                  <CaretDownIcon size={16} weight="bold" className={styles.chevronIcon} />
                ) : (
                  <CaretUpIcon size={16} weight="bold" className={styles.chevronIcon} />
                )}
              </div>
            </button>

            {!isHapusCollapsed && (
              <div className={styles.dangerCollapseBox}>
                <p className={styles.dangerWarningText}>
                  <strong>Perhatian:</strong> Tindakan ini akan menghapus seluruh data (dial-in, resep menu, manual brew, beans journal, barista, mesin, grinder, biji kopi, dan alat seduh) secara permanen di perangkat ini.
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="button"
                    varian="danger"
                    ukuran="small"
                    onClick={() => {
                      setInputKonfirmasiHapus('')
                      setModalConfirmHapusOpen(true)
                    }}
                  >
                    <TrashIcon size={14} weight="bold" />
                    <span>Hapus</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* GRUP 4: TAMPILAN */}
      <section className={styles.groupSection} aria-label="Setelan Tampilan">
        <h2 className={styles.groupLabel}>Tampilan</h2>
        <div className={styles.groupCard}>
          {/* Menu 9: Tema Tampilan */}
          <div className={styles.themeRow}>
            <div className={styles.themeHeader}>
              <div className={styles.menuIconCircle}>
                {tema === 'gelap' ? (
                  <MoonIcon size={20} weight="fill" />
                ) : tema === 'terang' ? (
                  <SunIcon size={20} weight="bold" />
                ) : (
                  <CircleHalfIcon size={20} weight="bold" />
                )}
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Tema Tampilan</span>
                <span className={styles.menuSubtitle}>
                  {tema === 'sistem'
                    ? 'Mengikuti pengaturan HP'
                    : tema === 'gelap'
                      ? 'Mode gelap aktif'
                      : 'Mode terang aktif'}
                </span>
              </div>
            </div>

            <div className={styles.themeSegmentFull}>
              <button
                type="button"
                className={`${styles.themeBtnFull} ${tema === 'terang' ? styles.themeBtnActive : ''}`}
                onClick={() => setTema('terang')}
              >
                <SunIcon size={14} weight="bold" />
                <span>Terang</span>
              </button>
              <button
                type="button"
                className={`${styles.themeBtnFull} ${tema === 'gelap' ? styles.themeBtnActive : ''}`}
                onClick={() => setTema('gelap')}
              >
                <MoonIcon size={14} weight="fill" />
                <span>Gelap</span>
              </button>
              <button
                type="button"
                className={`${styles.themeBtnFull} ${tema === 'sistem' ? styles.themeBtnActive : ''}`}
                onClick={() => setTema('sistem')}
              >
                <CircleHalfIcon size={14} weight="bold" />
                <span>Sistem</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* GRUP 5: DIAGNOSTIK & BANTUAN */}
      <section className={styles.groupSection} aria-label="Bantuan dan Diagnostik Sistem">
        <h2 className={styles.groupLabel}>Bantuan</h2>
        <div className={styles.groupCard}>
          {/* Menu: Panduan Aplikasi (2 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => window.dispatchEvent(new CustomEvent('gb:open-onboarding'))}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <SparkleIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Panduan Aplikasi</span>
                <span className={styles.menuSubtitle}>Lihat kembali fitur & petunjuk awal</span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>

          {/* Menu 11: Tentang (1 kata) */}
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => setActiveView('about')}
          >
            <div className={styles.menuLeft}>
              <div className={styles.menuIconCircle}>
                <InfoIcon size={20} weight="bold" />
              </div>
              <div className={styles.menuText}>
                <span className={styles.menuTitle}>Tentang</span>
                <span className={styles.menuSubtitle}>
                  Glitch Coffee • Glitch Brew v1.0.0
                </span>
              </div>
            </div>
            <div className={styles.menuRight}>
              <CaretRightIcon size={16} weight="bold" className={styles.chevronIcon} />
            </div>
          </button>
        </div>
      </section>

      {/* Footer Info Versi */}
      <footer
        className={styles.appFooter}
        onClick={() => setActiveView('about')}
        style={{ cursor: 'pointer' }}
        title="Buka informasi aplikasi"
      >
        <span className={styles.appVersion}>Glitch Brew v1.0.0</span>
        <span className={styles.authorTag}>vsl.vctm</span>
      </footer>

      {/* Modal Konfirmasi Hapus Data Ketik 'HAPUS' */}
      {modalConfirmHapusOpen && (
        <Modal
          isOpen={modalConfirmHapusOpen}
          onClose={() => {
            setModalConfirmHapusOpen(false)
            setInputKonfirmasiHapus('')
          }}
          judul="Konfirmasi Hapus"
        >
          <div className={styles.confirmModalContent}>
            <p className={styles.confirmNotice}>
              Tindakan ini akan <strong>menghapus seluruh data aplikasi</strong> (riwayat dial-in, resep menu, manual brew, serta seluruh master data) secara permanen dan tidak dapat dipulihkan.
            </p>
            <div className={styles.confirmInputGroup}>
              <label htmlFor="inputHapusConfirm" className={styles.groupLabel} style={{ textTransform: 'none' }}>
                Ketik <strong>HAPUS</strong> untuk konfirmasi:
              </label>
              <Input
                id="inputHapusConfirm"
                type="text"
                placeholder="Ketik HAPUS"
                value={inputKonfirmasiHapus}
                onChange={(e) => setInputKonfirmasiHapus(e.target.value)}
                autoComplete="off"
                autoFocus
              />
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
              <Button
                type="button"
                varian="secondary"
                onClick={() => {
                  setModalConfirmHapusOpen(false)
                  setInputKonfirmasiHapus('')
                }}
              >
                Batal
              </Button>
              <Button
                type="button"
                varian="danger"
                disabled={inputKonfirmasiHapus.trim().toUpperCase() !== 'HAPUS'}
                onClick={handleExecuteHapusData}
              >
                Hapus
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
