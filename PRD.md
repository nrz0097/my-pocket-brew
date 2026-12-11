# PRD: Glitch Brew (draft v0.3)

PWA mobile untuk barista: mencatat kalibrasi espresso, menyimpan resep manual brew, dan mengelola data beans, mesin, grinder, serta barista.

Status: kebutuhan produk dan arah desain terkunci. Sisa pertanyaan ada di bagian 11 (printer).

**Target rilis:** satu codebase web, dibungkus **Capacitor** jadi aplikasi Android (build di Android Studio). Versi PWA di browser tetap jalan, tapi tanpa fitur print.

**Keputusan yang sudah diambil:**
- Tanpa login, tanpa backend. Data hanya di perangkat; beda HP beda data.
- Grinder jadi master data sendiri; setiap shot dan resep mencatat grinder + setting angkanya.
- Rasa: teks bebas.
- Aksen warna: cokelat kopi (bagian 9).
- Mode terang & gelap dengan toggle.
- Antarmuka penuh bahasa Indonesia.

---

## 1. Masalah & Tujuan

**Masalah.** Kalibrasi espresso (dial-in) biasanya dicatat di kertas, chat, atau ingatan. Akibatnya:
- Shot yang sudah pas di pagi hari tidak bisa direplikasi besoknya.
- Barista shift berikutnya mengulang dial-in dari nol.
- Resep pour-over hidup di kepala satu orang.

**Tujuan.**
1. Mencatat satu shot dalam waktu kurang dari 20 detik, satu tangan, tangan basah.
2. Melihat riwayat dial-in per beans dan per mesin, lalu menyalin shot terbaik sebagai titik awal.
3. Menyimpan resep manual brew yang bisa dijalankan ulang langkah demi langkah dengan timer.
4. Bekerja tanpa internet (bar sering punya sinyal buruk).

**Bukan tujuan (v1).** Kasir/POS, stok inventori, resep minuman berbasis susu, integrasi timbangan Bluetooth.

---

## 2. Pengguna

| Persona | Kebutuhan utama |
|---|---|
| Barista di bar | Catat shot cepat, lihat setting terakhir yang berhasil |
| Head barista | Bandingkan hasil antar barista, tandai resep standar |
| Home brewer | Simpan resep pour-over pribadi |

Konteks pakai: berdiri, satu tangan pegang portafilter, layar kena cipratan, lampu bar bisa redup.

---

## 3. Fitur

### F1. Catat Ekstraksi (Espresso)

**Field dari PRD awal (dirapikan):**

| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| Barista | pilih dari master | ya | default: barista aktif terakhir |
| Mesin | pilih dari master | ya | default: terakhir dipakai |
| Beans | pilih dari master | ya | default: terakhir dipakai |
| Tanggal & jam | datetime | ya | otomatis saat simpan |
| Grind size | pilihan: Fine / Medium Fine / Medium / Coarse | ya | kategori kasar; detailnya di setting grinder |
| Dose | angka (g), 1 desimal | ya | |
| Jumlah shot | Single / Double | ya | |
| Suhu air | angka (°C) | tidak | default dari setting mesin |
| Waktu ekstraksi | detik | ya | diisi dari timer bawaan, bisa diedit |
| Yield | angka (g), 1 desimal | ya | |
| Rasa | teks bebas | tidak | |
| Catatan | teks bebas | tidak | |

**Tambahan yang diusulkan:**

| Field | Alasan |
|---|---|
| **Setting grinder** (angka bebas, mis. `2.5` atau `14 klik`) | 4 level grind terlalu kasar untuk dial-in espresso. Perbedaan shot 25s vs 32s sering cuma setengah angka di grinder |
| **Grinder** (pilih dari master) | Setting `14` di Mazzer beda arti dengan `14` di Eureka |
| **Rasio** (otomatis: yield ÷ dose, ditampilkan `1 : 2.1`) | Angka yang benar-benar dipakai barista untuk menilai shot; tidak perlu diketik |
| **Hari setelah roasting** (otomatis dari tanggal roast beans) | Beans umur 5 hari dan 25 hari butuh grind berbeda |
| **Tandai "Shot acuan"** | Satu tap untuk menandai shot yang pas, dijadikan default berikutnya |

**Alur inti:**
1. Buka tab Ekstraksi, form sudah terisi dari shot acuan terakhir untuk beans tersebut.
2. Ubah variabel yang mau dites (biasanya cuma grind).
3. Tekan tombol timer besar saat pompa nyala, tekan lagi saat berhenti. Waktu terisi.
4. Ketik yield, pilih rasa, simpan.
5. Tombol **"Ulangi dengan perubahan"** menduplikasi shot barusan untuk iterasi berikutnya.

**Kelola:** daftar riwayat, filter per beans / mesin / barista / tanggal, edit, hapus (dengan undo), tandai acuan.

### F2. Manajemen Barista
- Field: nama.
- Satu barista "aktif" per perangkat, ganti lewat satu tap di header.
- Tanpa login. Barista hanya label pencatat, bukan akun.

### F3. Manajemen Mesin
- Field: nama mesin, suhu default (opsional, mengisi otomatis suhu air di form shot).

### F3b. Manajemen Grinder
- Field: nama grinder, catatan skala (opsional, mis. "0 = paling halus, step 0.5").
- Dipakai di form ekstraksi **dan** resep manual brew.
- Saat grinder dipilih, form menampilkan setting terakhir yang dipakai dengan grinder + beans itu.

### F4. Manajemen Beans
| Field | Tipe | Catatan |
|---|---|---|
| Nama beans | teks | |
| Roastery | teks | ejaan di PRD awal: "rostery" |
| Tanggal beli | tanggal | |
| **Tanggal roasting** (usul) | tanggal | lebih menentukan rasa daripada tanggal beli |
| Origin, proses, roast level (usul, opsional) | teks / pilihan | membantu membedakan dua beans dari roastery yang sama |
| Status | Aktif / Habis | beans habis disembunyikan dari pilihan, riwayatnya tetap ada |

### F5. Teknik Manual Brew

**Field dari PRD awal (dirapikan):**

| Field | Tipe | Catatan |
|---|---|---|
| Nama teknik | teks | mis. "V60 4:6 Kasuya" |
| Metode | pilihan + bisa tambah sendiri | default: V60, Kalita Wave, Chemex, Origami, AeroPress, French Press, Vietnam Drip, Kono |
| Dose | g | |
| Grinder | pilih dari master | opsional |
| Grind size | Fine / Medium Fine / Medium / Coarse | |
| Setting grinder | angka/teks bebas | opsional, mis. `22 klik` |
| Suhu air | °C | |
| Proses | **daftar langkah terstruktur** (lihat bawah) | menggantikan teks bebas |
| Tasting notes | teks / tag | |
| Catatan | teks bebas | |

**Usulan: "Interval waktu" + "Proses" digabung jadi daftar langkah.** Daripada menulis "blooming di detik 30, lanjut pouring...", tiap langkah punya:

| Kolom | Contoh |
|---|---|
| Mulai di | `0:00` |
| Aksi | Bloom / Pour / Swirl / Stir / Tunggu / Drawdown |
| Target air (kumulatif, g) | `50` |
| Catatan | "pour spiral dari tengah" |

Dari langkah-langkah itu aplikasi bisa menghitung otomatis: **total air**, **rasio** (`1 : 15`), dan **total waktu**.

**Mode Seduh (fitur turunan).** Tombol "Seduh sekarang" menjalankan resep: timer berjalan, langkah aktif ditampilkan besar beserta target gram, getar + bunyi pendek 3 detik sebelum langkah berikutnya, layar tidak mati selama menyeduh.

### F6. Print Catatan Kalibrasi (Printer Thermal Bluetooth)

Hanya di aplikasi Android. Di versi browser tombol print tidak ditampilkan.

**Alur:**
1. Pertama kali: tab Data → Printer → pilih printer dari daftar perangkat Bluetooth yang sudah di-pair di pengaturan Android. Lebar kertas dipilih di sini (58 mm / 80 mm).
2. Dari detail shot (atau riwayat satu sesi), tekan **Cetak**.
3. Jika printer mati / di luar jangkauan: pesan jelas ("Printer tidak terhubung. Nyalakan printer lalu coba lagi") + tombol Coba lagi. Catatan tidak hilang.

**Contoh isi struk (58 mm, 32 karakter):**
```
       KALIBRASI ESPRESSO
     12 Nov 2026  14:30
--------------------------------
Barista   : Rani
Mesin     : La Marzocco Linea
Grinder   : Mazzer Mini  (2.5)
Beans     : Gayo Wine
            Roast 01 Nov (11 hr)
--------------------------------
Dose      : 18.0 g   Double
Yield     : 36.5 g
Rasio     : 1 : 2.0
Waktu     : 28 detik
Suhu      : 93 C
--------------------------------
Rasa:
Manis, asam buah, body sedang
Catatan:
Grind turun 0.5 dari shot sblm
--------------------------------
```
Nama di contoh adalah placeholder.

**Batasan teknis:** printer thermal murah umumnya memakai teks ASCII; karakter seperti `°` dan emoji tidak dicetak, jadi ditulis `C` dan dibuang otomatis.

---

## 4. Kebutuhan Non-Fungsional

| Area | Kebutuhan |
|---|---|
| Offline | Semua fitur jalan tanpa internet; data di perangkat (IndexedDB) |
| Install | Bisa "Add to Home Screen" di Android & iOS, buka tanpa address bar |
| Backup | Export / import JSON; export CSV untuk riwayat ekstraksi |
| Timer | Akurat sampai 0.1 detik, tetap benar walau layar dikunci sebentar; Wake Lock aktif saat timer jalan |
| Sentuhan | Target tap minimal 48px; tombol timer jauh lebih besar; aksi utama di jangkauan jempol (bawah layar) |
| Komponen Seleksi & Navigasi Mobile | Menggantikan dropdown `<select>` dan scrolling pill horizontal dengan Sticky Chip Bar + Bottom Sheet Drawer di seluruh aplikasi (Espresso, Brew, Master Data, Resep, Beans Modal), dengan target sentuh $\ge 52\text{px}$ untuk jempol satu tangan barista |
| Tab Navigasi | 4 menu utama: Home (dashboard acuan kalibrasi), Dial-in (timer kalibrasi & riwayat shot), Brew (resep manual brew & mode runner), Other (Master Data Barista/Mesin/Grinder/Beans + Pengaturan Tema & Backup JSON) |
| Aksesibilitas | Kontras WCAG AA, bisa dipakai dengan pembaca layar, ukuran teks mengikuti setting sistem |
| Data aman | Menghapus beans / mesin yang punya riwayat → diarsipkan, bukan dihapus, supaya riwayat tidak rusak |

---

## 5. Model Data (ringkas)

```
Barista     { id, nama, dibuatPada }
Mesin       { id, nama, suhuDefault?, arsip }
Grinder     { id, nama, catatanSkala?, arsip }
Beans       { id, nama, roastery, tanggalBeli, tanggalRoast?, origin?, proses?, roastLevel?, status }
Ekstraksi   { id, baristaId, mesinId, grinderId?, beansId, waktu,
              grindSize, grindSetting?, dose, shot, suhu?, durasiDetik,
              yield, rasa?, catatan?, acuan }
MetodeBrew  { id, nama, bawaan }
TeknikBrew  { id, nama, metodeId, dose, grindSize, grindSetting?, suhu,
              grinderId?, langkah: [{ mulaiDetik, aksi, targetAir?, catatan? }],
              tastingNotes?, catatan? }
Pengaturan  { baristaAktifId?, tema: terang|gelap|sistem,
              printer?: { nama, alamat, lebarKertas: 58|80 },
              exportTerakhir? }
```
Rasio, total air, total waktu, dan umur beans dihitung, tidak disimpan.

---

## 6. Struktur Layar

Bottom navigation, 4 tab:

| Tab | Isi |
|---|---|
| **Bar** (beranda) | Shot acuan per beans aktif, shot terakhir, tren waktu ekstraksi hari ini |
| **Espresso** | Form catat + timer, riwayat |
| **Brew** | Daftar resep, detail, Mode Seduh |
| **Data** | Barista, Mesin, Grinder, Beans, Metode, Printer, Tema, Backup |

Ganti barista aktif: dari header, bukan tab terpisah.

---

## 7. Rekomendasi Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Build | **Vite + React + TypeScript** | Build cepat, ekosistem PWA & Capacitor matang, tipe data mencegah salah field |
| Native Android | **Capacitor 7** + Android Studio | Membungkus build web jadi APK/AAB; akses Bluetooth, file, getar, layar tetap nyala |
| PWA | **vite-plugin-pwa** (Workbox) | Versi browser tetap bisa di-install dan jalan offline |
| Penyimpanan | **Dexie.js** (IndexedDB) + `dexie-react-hooks` | Satu kode untuk browser dan Android WebView; query per beans/tanggal, reaktif ke UI |
| Routing | **React Router** | Cukup untuk 4 tab + detail |
| Styling | **CSS Modules + CSS custom properties** | Token warna/ukuran jadi variabel; tema terang/gelap cukup tukar variabel |
| Form | **React Hook Form + Zod** | Validasi angka (dose, yield); skema yang sama dipakai untuk import JSON |
| Chart | SVG manual | Grafik yang dibutuhkan sangat sederhana; library chart berlebihan |
| Test | Vitest + Playwright | Uji timer dan alur catat shot di viewport mobile |

**Plugin Capacitor:**

| Kebutuhan | Plugin | Catatan |
|---|---|---|
| Print Bluetooth | Plugin **Bluetooth Classic (SPP)**, kandidat: `@devlas/capacitor-thermal-printer` | Diverifikasi dengan printer asli sebelum dipilih final. `@capacitor-community/bluetooth-le` **tidak** cocok: kebanyakan printer thermal murah memakai Bluetooth Classic, bukan BLE |
| Susun perintah ESC/POS | `@point-of-sale/receipt-printer-encoder` | Mengubah teks struk jadi byte ESC/POS (rata tengah, tebal, potong kertas), mendukung 58 & 80 mm |
| Export / import backup | `@capacitor/filesystem` + `@capacitor/share` | Simpan file JSON/CSV atau kirim lewat WhatsApp/Drive |
| Layar tetap nyala saat timer | `@capacitor-community/keep-awake` | Di browser memakai Wake Lock API |
| Getar saat ganti langkah | `@capacitor/haptics` | |
| Izin Android 12+ | `BLUETOOTH_CONNECT`, `BLUETOOTH_SCAN` | Diminta saat pertama kali membuka pengaturan printer, bukan saat aplikasi dibuka |

Tidak ada backend. Pindah HP dilakukan lewat export/import file JSON di tab Data.

> [!WARNING]
> Data hilang jika user uninstall aplikasi atau menghapus data aplikasi. Aplikasi menampilkan pengingat backup jika export terakhir lebih dari 14 hari. Di versi browser, aplikasi juga meminta `navigator.storage.persist()`.

---

## 8. Rilis Bertahap

| Versi | Isi |
|---|---|
| **v0.1** | Master data (barista, mesin, grinder, beans), catat ekstraksi + timer, riwayat, mode terang/gelap, PWA offline |
| **v0.2** | Shot acuan, "ulangi dengan perubahan", filter, export/import |
| **v0.3** | Bungkus Capacitor + build Android Studio, print struk kalibrasi via Bluetooth |
| **v0.4** | Manual brew dengan langkah terstruktur + Mode Seduh |
| **v0.5** | Grafik tren per beans, perbandingan dua shot |

Print sengaja di v0.3, bukan di akhir: risiko teknis terbesar ada di kompatibilitas printer, jadi lebih baik ketahuan lebih awal.

---

## 9. Arah Desain

> Reading this as: **alat kerja mobile** untuk **barista di bar**, bahasa visual **minimalis modern, bersih, tipografi lega**, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

ui-prd.md dipakai sebagai referensi **rasa**, bukan cetakan. Yang diambil: permukaan datar tanpa shadow, satu warna aksen, angka besar untuk metrik.

### Prinsip

| Prinsip | Wujudnya | Alasan |
|---|---|---|
| **Tipografi yang memimpin** | Angka kunci (waktu, rasio, yield) 40–56px; label 13–14px warna sekunder; teks isi 16px dengan line-height 1.5 | Barista melirik layar dari jarak lengan; angka harus terbaca tanpa fokus |
| **Ruang lega** | Jarak antar grup 32px, dalam grup 12–16px; satu layar satu tugas | Ruang kosong yang memisahkan grup, bukan garis dan kotak |
| **Satu fokus per layar** | Beranda: shot acuan. Espresso: tombol timer. Seduh: langkah aktif | Pengguna tahu harus melihat ke mana dalam sepersekian detik |
| **Kartu seperlunya** | Kartu hanya untuk item yang bisa disentuh (riwayat, resep). Form dan detail ditulis langsung di kanvas | Menghindari layar penuh kotak bertumpuk |
| **Aksen hemat** | Cokelat hanya di aksi utama, timer berjalan, data aktif di grafik | Aksen di mana-mana tidak lagi menandai apa-apa |
| **Gerak minimal** | Hanya transisi status (timer mulai/berhenti, langkah berganti) dan feedback tekan | Alat kerja; animasi dekoratif mengganggu |
| **Jempol dulu** | Aksi utama di sepertiga bawah layar, target tap min. 48px, tombol timer selebar layar | Satu tangan, tangan lain pegang portafilter |

### Keputusan komponen (dari tinjauan antislop A–E)

| Elemen | Keputusan |
|---|---|
| Layout beranda | Satu blok fokus (shot acuan) + daftar biasa. Tanpa bento grid |
| Radius | Kartu 20px, tombol & input 14px, pill hanya untuk chip pilihan (grind size, shot) dan tab |
| Ikon | **Phosphor** (Regular), hanya di bottom nav dan aksi yang butuh ikon. Ikon khusus kopi (portafilter, dripper) dibuat bila dibutuhkan, setelah disetujui |
| Tombol | Label kata kerja tanpa panah: "Mulai", "Simpan shot", "Cetak", "Seduh sekarang" |
| Font | **Plus Jakarta Sans**: bentuk geometris yang tenang cocok untuk gaya minimalis, angka tabular jelas untuk timer & gram, dibuat oleh studio Indonesia (Tokotype) |

### Palet (usulan, kontras sudah dicek)

| Peran | Terang | Gelap | Kontras teks |
|---|---|---|---|
| Kanvas | `#F4F5F7` | `#16181D` | |
| Kartu | `#FFFFFF` | `#1F2228` | |
| Surface sekunder | `#EAECEF` | `#2A2E35` | |
| Teks utama | `#111315` | `#EDEEF0` | 15.3:1 (gelap) |
| Teks sekunder | `#60666F` | `#9A9FA8` | 5.3:1 / 6.0:1 |
| **Aksen kopi** | `#7A4A2E` | `#D4A27A` | 7.4:1 di putih / 7.8:1 di kanvas gelap |
| Tint aksen | `#F3E9E1` | `#3A2C22` | aksen di atas tint 6.2:1 |
| Bottom nav | `#16181D` | `#2A2E35` | |

> [!NOTE]
> Teks sekunder `#6E747E` dari ui-prd hanya 4.31:1 di atas kanvas `#F4F5F7`, gagal WCAG AA. Digelapkan jadi `#60666F`.

Alasan aksen: cokelat roasting medium (`#7A4A2E`) di mode terang, crema (`#D4A27A`) di mode gelap. Dipakai hanya untuk tombol aksi utama, timer berjalan, dan batang grafik aktif.

---

## 10. Keputusan

| # | Pertanyaan | Jawaban |
|---|---|---|
| 1 | Satu perangkat atau tim? | Lokal per perangkat, tanpa login |
| 2 | Setting grinder? | Ya, plus master data grinder |
| 3 | Format rasa? | Teks bebas |
| 4 | Warna aksen? | Cokelat kopi |
| 5 | Mode gelap? | Ya, toggle terang/gelap |
| 6 | Bahasa? | Penuh bahasa Indonesia |
| 7 | Gaya UI | Minimalis modern, bersih, tipografi & ruang lega; ui-prd hanya referensi rasa |
| 8 | Platform | Android via Capacitor + Android Studio; PWA tetap ada |
| 9 | Print | Struk kalibrasi ke printer thermal Bluetooth (Android saja) |

Catatan bahasa: istilah yang dipakai barista sehari-hari (espresso, shot, yield, dose, bloom, V60) tetap ditulis seperti itu karena itu kosakata kerja mereka; label dan tombol lainnya bahasa Indonesia.

---

## 11. Pertanyaan Terbuka (printer)

1. **Merek/model printer** yang akan dipakai? Untuk memastikan Bluetooth Classic atau BLE, dan lebar 58 atau 80 mm.
2. **Yang dicetak:** satu shot saja, atau juga ringkasan satu sesi dial-in (beberapa shot berurutan untuk beans yang sama)?
3. **Resep manual brew** perlu bisa dicetak juga?
4. **Judul di struk:** cukup "Kalibrasi Espresso", atau ada nama kedai yang ingin dicetak (diisi di pengaturan)?

