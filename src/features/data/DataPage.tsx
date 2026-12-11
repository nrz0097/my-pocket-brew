import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  ArchiveIcon,
  CheckIcon,
  CaretDownIcon,
  FolderIcon,
} from '@phosphor-icons/react'
import { db } from '../../db/db'
import type { Barista, Beans, Grinder, Mesin, MetodeBrew } from '../../db/types'
import { Button, EmptyState, Memuat, PageHeader, Badge } from '../../components/ui'
import { BottomSheet, BottomSheetOption } from '../../components/BottomSheet'
import { bacaBaristaAktifId, simpanBaristaAktifId } from '../../lib/baristaAktif'
import { BaristaModal } from './BaristaModal'
import { MesinModal } from './MesinModal'
import { GrinderModal } from './GrinderModal'
import { BeansModal } from './BeansModal'
import { MetodeBrewModal } from './MetodeBrewModal'
import { useDialog } from '../../components/dialog'
import styles from './DataPage.module.css'

type TabKategori = 'barista' | 'mesin' | 'grinder' | 'beans' | 'metode'

export function DataPage({ showHeader = true }: { showHeader?: boolean }) {
  const dialog = useDialog()
  const [tabAktif, setTabAktif] = useState<TabKategori>('barista')
  const [sheetKategoriOpen, setSheetKategoriOpen] = useState(false)
  const [baristaAktifId, setBaristaAktifId] = useState<string | null>(bacaBaristaAktifId)

  // Modals state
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

  // Queries
  const baristas = useLiveQuery(() => db.barista.toArray())
  const mesins = useLiveQuery(() => db.mesin.toArray())
  const grinders = useLiveQuery(() => db.grinder.toArray())
  const beansList = useLiveQuery(() => db.beans.toArray())
  const metodeList = useLiveQuery(() => db.metodeBrew.toArray())
  const recipesList = useLiveQuery(() => db.teknikBrew.toArray())

  const handlePilihBaristaAktif = (id: string) => {
    simpanBaristaAktifId(id)
    setBaristaAktifId(id)
  }

  const handleDeleteBarista = async (b: Barista) => {
    // Gunakan filter() agar aman dari SchemaError jika field tidak terindeks
    const jumlahDipakai = await db.ekstraksi.filter((s) => s.baristaId === b.id).count()
    if (jumlahDipakai > 0) {
      await dialog.alert({
        title: 'Barista Tidak Dapat Dihapus',
        pesan: `Profil barista "${b.nama}" sudah tercatat pada ${jumlahDipakai} riwayat kalibrasi dial-in espresso. Data tidak dapat dihapus untuk menjaga riwayat kalibrasi.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Barista',
      pesan: `Hapus profil barista "${b.nama}" dari data master?`,
      confirmText: 'Hapus',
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

  const handleToggleArsipMesin = async (m: Mesin) => {
    await db.mesin.update(m.id, { arsip: !m.arsip })
  }

  const handleDeleteMesin = async (m: Mesin) => {
    // Gunakan filter() agar aman dari SchemaError
    const jumlahDipakai = await db.ekstraksi.filter((s) => s.mesinId === m.id).count()
    if (jumlahDipakai > 0) {
      await dialog.alert({
        title: 'Mesin Tidak Dapat Dihapus',
        pesan: `Mesin "${m.nama}" tidak dapat dihapus karena sudah dipakai pada ${jumlahDipakai} data dial-in espresso. Gunakan fitur Arsip agar mesin ini tidak lagi muncul di pilihan baru tanpa merusak riwayat kalibrasi Anda.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Mesin Espresso',
      pesan: `Hapus mesin "${m.nama}" secara permanen dari master data?`,
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.mesin.delete(m.id)
      dialog.toast.success(`Mesin "${m.nama}" berhasil dihapus`)
    }
  }

  const handleToggleArsipGrinder = async (g: Grinder) => {
    await db.grinder.update(g.id, { arsip: !g.arsip })
  }

  const handleDeleteGrinder = async (g: Grinder) => {
    // PENTING: grinderId bukan index di ekstraksi maupun teknikBrew, WAJIB gunakan filter()
    const countEkstraksi = await db.ekstraksi.filter((s) => s.grinderId === g.id).count()
    const countTeknik = await db.teknikBrew.filter((t) => t.grinderId === g.id).count()
    const totalDipakai = countEkstraksi + countTeknik

    if (totalDipakai > 0) {
      await dialog.alert({
        title: 'Grinder Tidak Dapat Dihapus',
        pesan: `Grinder "${g.nama}" tidak dapat dihapus karena sudah dipakai pada ${totalDipakai} data (${countEkstraksi} dial-in, ${countTeknik} resep manual brew). Silakan gunakan tombol Arsip agar data riwayat Anda tetap utuh.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Grinder',
      pesan: `Hapus grinder "${g.nama}" dari data master?`,
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.grinder.delete(g.id)
      dialog.toast.success(`Grinder "${g.nama}" berhasil dihapus`)
    }
  }

  const handleToggleStatusBeans = async (b: Beans) => {
    await db.beans.update(b.id, { status: b.status === 'aktif' ? 'habis' : 'aktif' })
  }

  const handleDeleteBeans = async (b: Beans) => {
    const jumlahDipakai = await db.ekstraksi.filter((s) => s.beansId === b.id).count()
    if (jumlahDipakai > 0) {
      await dialog.alert({
        title: 'Biji Kopi Tidak Dapat Dihapus',
        pesan: `Biji kopi "${b.nama}" tidak dapat dihapus karena sudah tercatat pada ${jumlahDipakai} riwayat dial-in espresso. Anda dapat mengubah statusnya menjadi "Habis" agar tidak muncul di form baru.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Biji Kopi',
      pesan: `Hapus data beans "${b.nama}" dari daftar stok?`,
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.beans.delete(b.id)
      dialog.toast.success(`Beans "${b.nama}" berhasil dihapus`)
    }
  }

  const handleDeleteMetode = async (m: MetodeBrew) => {
    const usageCount = await db.teknikBrew.filter((t) => t.metodeId === m.id).count()
    if (usageCount > 0) {
      await dialog.alert({
        title: 'Alat Seduh Tidak Dapat Dihapus',
        pesan: `Alat seduh "${m.nama}" sedang dipakai pada ${usageCount} catatan resep pouring. Ubah atau hapus resep terlebih dahulu.`,
        varian: 'warning',
      })
      return
    }

    const confirmed = await dialog.confirm({
      title: 'Hapus Alat Seduh',
      pesan: `Hapus alat seduh "${m.nama}" dari data master?`,
      confirmText: 'Hapus',
      varian: 'danger',
    })
    if (confirmed) {
      await db.metodeBrew.delete(m.id)
      dialog.toast.success(`Alat seduh "${m.nama}" berhasil dihapus`)
    }
  }

  const KATEGORI_CONFIG: { id: TabKategori; label: string; count?: number }[] = [
    { id: 'barista', label: 'Barista', count: baristas?.length },
    { id: 'mesin', label: 'Mesin Espresso', count: mesins?.length },
    { id: 'grinder', label: 'Grinder', count: grinders?.length },
    { id: 'beans', label: 'Biji Kopi (Beans)', count: beansList?.length },
    { id: 'metode', label: 'Alat Seduh', count: metodeList?.length },
  ]

  const kategoriAktifConfig = KATEGORI_CONFIG.find((k) => k.id === tabAktif)

  return (
    <div className={styles.container}>
      {showHeader && <PageHeader judul="Master data" konteks="alat, barista & biji kopi" />}

      {/* Mobile Sticky Category Bar with Bottom Sheet trigger */}
      <div className={styles.mobileCategoryBar}>
        <button
          type="button"
          className={styles.categoryChip}
          onClick={() => setSheetKategoriOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={sheetKategoriOpen}
        >
          <FolderIcon size={16} weight="bold" />
          <span>Kategori: {kategoriAktifConfig?.label}</span>
          {typeof kategoriAktifConfig?.count === 'number' && (
            <span className={styles.categoryChipCount}>{kategoriAktifConfig.count}</span>
          )}
          <CaretDownIcon size={14} weight="bold" />
        </button>
      </div>

      {/* Bottom Sheet Drawer for Category Selection on Mobile */}
      <BottomSheet
        isOpen={sheetKategoriOpen}
        onClose={() => setSheetKategoriOpen(false)}
        title="Pilih Kategori Master Data"
        description="Kelola data mesin, barista, grinder, dan biji kopi"
      >
        {KATEGORI_CONFIG.map((kat) => (
          <BottomSheetOption
            key={kat.id}
            label={kat.label}
            count={kat.count}
            isSelected={tabAktif === kat.id}
            onClick={() => {
              setTabAktif(kat.id)
              setSheetKategoriOpen(false)
            }}
          />
        ))}
      </BottomSheet>

      {/* Category selector for Desktop/Tablet */}
      <nav className={styles.categoryNav} aria-label="Kategori master data">
        <button
          type="button"
          className={`${styles.categoryBtn} ${tabAktif === 'barista' ? styles.categoryBtnActive : ''}`}
          onClick={() => setTabAktif('barista')}
        >
          Barista {baristas ? `(${baristas.length})` : ''}
        </button>
        <button
          type="button"
          className={`${styles.categoryBtn} ${tabAktif === 'mesin' ? styles.categoryBtnActive : ''}`}
          onClick={() => setTabAktif('mesin')}
        >
          Mesin {mesins ? `(${mesins.length})` : ''}
        </button>
        <button
          type="button"
          className={`${styles.categoryBtn} ${tabAktif === 'grinder' ? styles.categoryBtnActive : ''}`}
          onClick={() => setTabAktif('grinder')}
        >
          Grinder {grinders ? `(${grinders.length})` : ''}
        </button>
        <button
          type="button"
          className={`${styles.categoryBtn} ${tabAktif === 'beans' ? styles.categoryBtnActive : ''}`}
          onClick={() => setTabAktif('beans')}
        >
          Beans {beansList ? `(${beansList.length})` : ''}
        </button>
        <button
          type="button"
          className={`${styles.categoryBtn} ${tabAktif === 'metode' ? styles.categoryBtnActive : ''}`}
          onClick={() => setTabAktif('metode')}
        >
          Alat Seduh {metodeList ? `(${metodeList.length})` : ''}
        </button>
      </nav>

      {/* Tab: Barista */}
      {tabAktif === 'barista' && (
        <section aria-labelledby="judul-barista">
          <div className={styles.sectionHeader}>
            <h2 id="judul-barista" className={styles.sectionTitle}>
              Daftar Barista
            </h2>
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditBarista(null)
                setModalBaristaOpen(true)
              }}
            >
              <PlusIcon size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>

          {!baristas ? (
            <Memuat apa="barista" />
          ) : baristas.length === 0 ? (
            <EmptyState judul="Belum ada barista">
              <p>Tambahkan nama barista untuk mencatat siapa yang melakukan kalibrasi.</p>
              <Button
                varian="secondary"
                onClick={() => {
                  setEditBarista(null)
                  setModalBaristaOpen(true)
                }}
              >
                + Tambah Barista Pertama
              </Button>
            </EmptyState>
          ) : (
            <div className={styles.itemList}>
              {baristas.map((b) => {
                const isAktif = baristaAktifId === b.id
                return (
                  <div key={b.id} className={styles.itemCard}>
                    <div className={styles.itemInfo}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span className={styles.itemTitle}>{b.nama}</span>
                        {isAktif && <Badge sukses>Aktif di HP ini</Badge>}
                      </div>
                      <span className={styles.itemSubtitle}>
                        {isAktif ? 'Dipakai sebagai pencatat utama' : 'Tap ikon centang untuk jadikan aktif'}
                      </span>
                    </div>

                    <div className={styles.itemActions}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => handlePilihBaristaAktif(b.id)}
                        aria-label={`Jadikan ${b.nama} barista aktif`}
                        title="Jadikan barista aktif"
                      >
                        <CheckIcon size={18} weight={isAktif ? 'bold' : 'regular'} />
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => {
                          setEditBarista(b)
                          setModalBaristaOpen(true)
                        }}
                        aria-label={`Ubah ${b.nama}`}
                      >
                        <PencilSimpleIcon size={18} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() => handleDeleteBarista(b)}
                        aria-label={`Hapus ${b.nama}`}
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab: Mesin */}
      {tabAktif === 'mesin' && (
        <section aria-labelledby="judul-mesin">
          <div className={styles.sectionHeader}>
            <h2 id="judul-mesin" className={styles.sectionTitle}>
              Mesin Espresso
            </h2>
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditMesin(null)
                setModalMesinOpen(true)
              }}
            >
              <PlusIcon size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>

          {!mesins ? (
            <Memuat apa="mesin" />
          ) : mesins.length === 0 ? (
            <EmptyState judul="Belum ada mesin espresso">
              <p>Daftarkan mesin espresso yang ada di bar Anda beserta suhu air standarnya.</p>
              <Button
                varian="secondary"
                onClick={() => {
                  setEditMesin(null)
                  setModalMesinOpen(true)
                }}
              >
                + Tambah Mesin
              </Button>
            </EmptyState>
          ) : (
            <div className={styles.itemList}>
              {mesins.map((m) => (
                <div key={m.id} className={styles.itemCard}>
                  <div className={styles.itemInfo}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className={styles.itemTitle}>{m.nama}</span>
                      {m.arsip && <Badge>Diarsipkan</Badge>}
                    </div>
                    <span className={styles.itemSubtitle}>
                      {m.suhuDefault ? `Suhu default: ${m.suhuDefault}°C` : 'Suhu default belum diatur'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => handleToggleArsipMesin(m)}
                      aria-label={m.arsip ? `Aktifkan kembali ${m.nama}` : `Arsipkan ${m.nama}`}
                      title={m.arsip ? 'Aktifkan' : 'Arsipkan'}
                    >
                      <ArchiveIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => {
                        setEditMesin(m)
                        setModalMesinOpen(true)
                      }}
                      aria-label={`Ubah ${m.nama}`}
                      title="Ubah mesin"
                    >
                      <PencilSimpleIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => handleDeleteMesin(m)}
                      aria-label={`Hapus ${m.nama}`}
                      title="Hapus mesin"
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: Grinder */}
      {tabAktif === 'grinder' && (
        <section aria-labelledby="judul-grinder">
          <div className={styles.sectionHeader}>
            <h2 id="judul-grinder" className={styles.sectionTitle}>
              Mesin Grinder
            </h2>
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditGrinder(null)
                setModalGrinderOpen(true)
              }}
            >
              <PlusIcon size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>

          {!grinders ? (
            <Memuat apa="grinder" />
          ) : grinders.length === 0 ? (
            <EmptyState judul="Belum ada grinder">
              <p>Catat grinder dan skala dialing-nya agar setelan grind espresso & manual brew konsisten.</p>
              <Button
                varian="secondary"
                onClick={() => {
                  setEditGrinder(null)
                  setModalGrinderOpen(true)
                }}
              >
                + Tambah Grinder
              </Button>
            </EmptyState>
          ) : (
            <div className={styles.itemList}>
              {grinders.map((g) => (
                <div key={g.id} className={styles.itemCard}>
                  <div className={styles.itemInfo}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className={styles.itemTitle}>{g.nama}</span>
                      {g.arsip && <Badge>Diarsipkan</Badge>}
                    </div>
                    <span className={styles.itemSubtitle}>
                      {g.catatanSkala ? `Skala: ${g.catatanSkala}` : 'Catatan skala belum diatur'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => handleToggleArsipGrinder(g)}
                      aria-label={g.arsip ? `Aktifkan kembali ${g.nama}` : `Arsipkan ${g.nama}`}
                      title={g.arsip ? 'Aktifkan' : 'Arsipkan'}
                    >
                      <ArchiveIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => {
                        setEditGrinder(g)
                        setModalGrinderOpen(true)
                      }}
                      aria-label={`Ubah ${g.nama}`}
                      title="Ubah grinder"
                    >
                      <PencilSimpleIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => handleDeleteGrinder(g)}
                      aria-label={`Hapus ${g.nama}`}
                      title="Hapus grinder"
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: Beans */}
      {tabAktif === 'beans' && (
        <section aria-labelledby="judul-beans">
          <div className={styles.sectionHeader}>
            <h2 id="judul-beans" className={styles.sectionTitle}>
              Daftar Beans (Biji Kopi)
            </h2>
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditBeans(null)
                setModalBeansOpen(true)
              }}
            >
              <PlusIcon size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>

          {!beansList ? (
            <Memuat apa="beans" />
          ) : beansList.length === 0 ? (
            <EmptyState judul="Belum ada beans">
              <p>Simpan data beans, roastery, serta tanggal sangrai untuk memantau kalibrasi harian.</p>
              <Button
                varian="secondary"
                onClick={() => {
                  setEditBeans(null)
                  setModalBeansOpen(true)
                }}
              >
                + Tambah Beans
              </Button>
            </EmptyState>
          ) : (
            <div className={styles.itemList}>
              {beansList.map((b) => (
                <div key={b.id} className={styles.itemCard}>
                  <div className={styles.itemInfo}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className={styles.itemTitle}>{b.nama}</span>
                      <Badge sukses={b.status === 'aktif'}>
                        {b.status === 'aktif' ? 'Aktif' : 'Habis'}
                      </Badge>
                    </div>
                    <span className={styles.itemSubtitle}>
                      {b.roastery} • {b.proses || 'Proses -'} • {b.roastLevel || 'Roast -'}
                    </span>
                    {b.tanggalRoast ? (
                      <span className={styles.itemSubtitle}>Roast: {b.tanggalRoast}</span>
                    ) : b.tanggalBeli ? (
                      <span className={styles.itemSubtitle}>Beli: {b.tanggalBeli}</span>
                    ) : null}
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => handleToggleStatusBeans(b)}
                      aria-label={`Ubah status ${b.nama}`}
                      title={b.status === 'aktif' ? 'Tandai habis' : 'Tandai aktif'}
                    >
                      <CheckIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => {
                        setEditBeans(b)
                        setModalBeansOpen(true)
                      }}
                      aria-label={`Ubah ${b.nama}`}
                    >
                      <PencilSimpleIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => handleDeleteBeans(b)}
                      aria-label={`Hapus ${b.nama}`}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: Alat Seduh (Metode Brew) */}
      {tabAktif === 'metode' && (
        <section aria-labelledby="judul-metode">
          <div className={styles.sectionHeader}>
            <h2 id="judul-metode" className={styles.sectionTitle}>
              Daftar Alat Seduh
            </h2>
            <Button
              varian="primary"
              ukuran="small"
              onClick={() => {
                setEditMetode(null)
                setModalMetodeOpen(true)
              }}
            >
              <PlusIcon size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>

          {!metodeList ? (
            <Memuat apa="alat seduh" />
          ) : metodeList.length === 0 ? (
            <EmptyState judul="Belum ada alat seduh">
              <p>Tambahkan alat seduh manual brew (V60, Aeropress, Kalita Wave, dll).</p>
              <Button
                varian="secondary"
                onClick={() => {
                  setEditMetode(null)
                  setModalMetodeOpen(true)
                }}
              >
                Tambah Alat Seduh
              </Button>
            </EmptyState>
          ) : (
            <div className={styles.itemList}>
              {metodeList.map((m) => {
                const recipeCount = recipesList?.filter((r) => r.metodeId === m.id).length || 0
                return (
                  <div key={m.id} className={styles.itemRow}>
                    <div className={styles.itemInfo}>
                      <span className={styles.itemNama}>{m.nama}</span>
                      <span className={styles.itemMeta}>
                        {m.bawaan ? 'Alat seduh bawaan' : 'Kustom barista'}
                        {recipeCount > 0 && ` • Digunakan pada ${recipeCount} resep`}
                      </span>
                    </div>

                    <div className={styles.itemAksi}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => {
                          setEditMetode(m)
                          setModalMetodeOpen(true)
                        }}
                        aria-label={`Ubah ${m.nama}`}
                      >
                        <PencilSimpleIcon size={18} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() => handleDeleteMetode(m)}
                        aria-label={`Hapus ${m.nama}`}
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Modals */}
      <BaristaModal
        key={editBarista?.id ?? 'new-barista'}
        isOpen={modalBaristaOpen}
        onClose={() => setModalBaristaOpen(false)}
        itemToEdit={editBarista}
      />
      <MesinModal
        key={editMesin?.id ?? 'new-mesin'}
        isOpen={modalMesinOpen}
        onClose={() => setModalMesinOpen(false)}
        itemToEdit={editMesin}
      />
      <GrinderModal
        key={editGrinder?.id ?? 'new-grinder'}
        isOpen={modalGrinderOpen}
        onClose={() => setModalGrinderOpen(false)}
        itemToEdit={editGrinder}
      />
      <BeansModal
        key={editBeans?.id ?? 'new-beans'}
        isOpen={modalBeansOpen}
        onClose={() => setModalBeansOpen(false)}
        itemToEdit={editBeans}
      />
      <MetodeBrewModal
        key={editMetode?.id ?? 'new-metode'}
        isOpen={modalMetodeOpen}
        onClose={() => setModalMetodeOpen(false)}
        itemToEdit={editMetode}
      />
    </div>
  )
}
