# My Pocket Brew

**My Pocket Brew** adalah aplikasi catatan kopi **100% offline** untuk barista, *home brewer*, dan pecinta kopi. Semua catatan kalibrasi espresso, resep seduh manual (*manual brew*), resep minuman bar, hingga koleksi bungkus biji kopi tersimpan langsung di perangkat Anda — **tanpa perlu login, tanpa akun, dan tanpa koneksi internet**.

> [!NOTE]
> **Catatan Pengembangan (Vibecoding):** Aplikasi ini dibuat menggunakan metode *vibecoding* (pengembangan berbantuan AI). Oleh karena itu, masih ada kemungkinan ditemukan bug, kekurangan tampilan di beberapa ukuran layar, atau perilaku yang belum sempurna. Disarankan untuk rutin mencadangkan data melalui fitur **Ekspor JSON** di menu *Other*, dan silakan laporkan kendala melalui tab *Issues* jika menemukan bug.

---

## Download APK Android

Unduh langsung versi rilis terbaru untuk Android melalui tautan di bawah ini:

👉 **[Download MyPocketBrew-v1.0.0.apk](https://github.com/nrz0097/my-pocket-brew/releases/latest/download/MyPocketBrew-v1.0.0.apk)**

Atau kunjungi halaman **[GitHub Releases](https://github.com/nrz0097/my-pocket-brew/releases)** untuk melihat semua versi rilis.

### Cara Install di Android
1. Unduh file `MyPocketBrew-v1.0.0.apk`.
2. Buka file APK yang sudah diunduh di HP Android Anda.
3. Jika muncul peringatan *Install from unknown sources / Instal aplikasi tidak dikenal*, izinkan sementara untuk browser atau file manager Anda.
4. Selesai — aplikasi langsung siap digunakan tanpa perlu login.

---

## Fitur Utama

### 1. Dial-in Espresso
* Catat parameter ekstraksi secara lengkap: biji kopi (*beans*), mesin espresso, barista, grinder, *grind size*, setting dial, *dose* (g), *yield* (g), rasio otomatis, suhu air, dan durasi ekstraksi dengan stopwatch bawaan.
* Klasifikasi otomatis hasil ekstraksi (*Ristretto*, *Espresso*, *Lungo*) beserta panduan penyesuaian rasa.
* Tandai **Shot Acuan** dan gunakan fitur **Ulangi** untuk menyalin parameter shot sebelumnya dengan cepat.

### 2. Manual Brew (Pour) & Timer Seduh Interaktif
* Buat resep tuangan (*bloom*, *pour*, *tunggu*, *drawdown*) lengkap dengan target berat air, waktu mulai/selesai, suhu, dan catatan per langkah.
* **Mode Seduh Interaktif**: Timer panduan real-time per tahapan seduh.
* **Penyesuaian Dose Sebelum Seduh**: Ubah gramasi *dose* sebelum mulai menyeduh, maka takaran air dan durasi otomatis menyesuaikan rasio tanpa mengubah data resep asli.
* Mendukung fitur **Duplikat Resep** untuk membuat variasi dengan cepat.

### 3. Katalog Resep Bar
* Simpan resep minuman kopi maupun non-kopi (dingin, panas, atau keduanya) beserta ukuran gelas, daftar bahan, langkah pembuatan, dan catatan barista.
* **Skala Takaran Otomatis**: Ubah salah satu takaran bahan sementara untuk menghitung ulang takaran bahan lainnya secara proporsional.
* Pencarian cepat dan filter berdasarkan kategori minuman.

### 4. Beans Journal (Etalase Koleksi Biji Kopi)
* Foto bungkus kopi dari kamera atau galeri dengan fitur **hapus background otomatis** langsung di perangkat.
* Tampilan rak etalase koleksi dengan pencarian, filter profil roasting, pengurutan tanggal terbaru, dan pagination 18 koleksi per halaman.
* Catat detail roastery, tanggal beli, proses, profil roasting, berat, harga (termasuk kalkulasi harga per 100g), dan *tasting notes*.

### 5. Brew Compass
* Panduan interaktif diagnosa rasa untuk **Manual Brew** dan **Espresso** guna membantu menentukan penyesuaian gilingan, rasio, atau suhu seduhan.

### 6. Master Data & Nilai Default Aktif
* Kelola data **Barista**, **Mesin Espresso**, **Grinder**, **Biji Kopi**, dan **Alat Seduh**.
* Tandai salah satu data sebagai **Aktif** agar otomatis terisi sebagai pilihan default saat mencatat dial-in atau resep baru.
* Dilengkapi panduan singkat mengenai jenis biji kopi dan alat seduh.

### 7. 100% Offline, Privasi Penuh & Berbagi via File JSON
* Seluruh data tersimpan secara lokal di perangkat (IndexedDB).
* **Cadangkan & Pulihkan Data (.json)**: Ekspor seluruh database ke file JSON untuk cadangan pribadi atau dibagikan ke perangkat lain tanpa server/cloud.
* Mendukung **Tema Terang & Gelap** (otomatis mengikuti sistem atau manual).

---

## Teknologi
* **Frontend**: React 19, TypeScript, Vite, React Router
* **Penyimpanan Lokal**: Dexie.js (IndexedDB)
* **Mobile**: Capacitor Android
* **Pemrosesan Gambar Offline**: `@imgly/background-removal`

## Menjalankan Secara Lokal (Developer)

```bash
npm install
npm run dev
```

Untuk build produksi & sinkronisasi Android:

```bash
npm run build
npx cap sync android
```

