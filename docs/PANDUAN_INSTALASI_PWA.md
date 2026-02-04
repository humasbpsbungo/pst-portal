# 📱 Panduan Instalasi Aplikasi PST Bungo

Portal Pelayanan Statistik Terpadu BPS Kabupaten Bungo dapat diinstal sebagai aplikasi di perangkat Anda untuk pengalaman yang lebih baik dan akses yang lebih cepat.

---

## 🌟 Keuntungan Menginstal Aplikasi

✅ **Akses Lebih Cepat** - Buka aplikasi langsung dari layar utama perangkat Anda  
✅ **Tampilan Layar Penuh** - Pengalaman seperti aplikasi native tanpa browser bar  
✅ **Bekerja Offline** - Beberapa fitur tetap dapat diakses tanpa koneksi internet  
✅ **Notifikasi** - Dapatkan pemberitahuan penting (jika diaktifkan)  
✅ **Hemat Data** - File aplikasi disimpan di perangkat Anda

---

## 📱 Cara Instalasi di Android

### Menggunakan Google Chrome

1. **Buka Website**

   - Buka browser Google Chrome di ponsel Android Anda
   - Kunjungi: `https://pst-bungo.netlify.app` (atau URL deployment Anda)

2. **Lihat Notifikasi Install**

   - Anda akan melihat popup "Tambahkan PST Bungo ke layar utama" di bagian bawah layar
   - Atau, ketuk ikon **tiga titik vertikal (⋮)** di pojok kanan atas

3. **Install Aplikasi**

   - Pilih **"Tambahkan ke layar utama"** atau **"Instal aplikasi"**
   - Ketuk **"Instal"** atau **"Tambahkan"** untuk konfirmasi

4. **Selesai!**
   - Ikon aplikasi PST Bungo akan muncul di layar utama Anda
   - Ketuk ikon untuk membuka aplikasi

### Menggunakan Microsoft Edge

1. Buka website di browser Microsoft Edge
2. Ketuk ikon **tiga titik (⋯)** di bagian bawah
3. Pilih **"Tambahkan ke ponsel"** atau **"Instal aplikasi"**
4. Ikuti instruksi untuk menyelesaikan instalasi

---

## 🍎 Cara Instalasi di iPhone/iPad (iOS)

### Menggunakan Safari

1. **Buka Website**

   - Buka browser Safari di iPhone/iPad Anda
   - Kunjungi: `https://pst-bungo.netlify.app` (atau URL deployment Anda)

2. **Buka Menu Share**

   - Ketuk tombol **Share** (ikon kotak dengan panah ke atas) di bagian bawah layar
   - Jika tidak terlihat, scroll halaman sedikit ke atas

3. **Tambahkan ke Home Screen**

   - Scroll ke bawah dalam menu Share
   - Pilih **"Add to Home Screen"** atau **"Tambahkan ke Layar Utama"**

4. **Beri Nama Aplikasi**

   - Nama default adalah "PST Bungo"
   - Anda dapat mengubahnya jika diinginkan
   - Ketuk **"Add"** atau **"Tambahkan"** di pojok kanan atas

5. **Selesai!**
   - Ikon aplikasi PST Bungo akan muncul di layar utama Anda
   - Ketuk ikon untuk membuka aplikasi

> **Catatan iOS**: Instalasi PWA di iOS hanya didukung melalui browser Safari. Browser lain seperti Chrome atau Firefox di iOS tidak mendukung fitur ini.

---

## 💻 Cara Instalasi di Desktop/Laptop

### Windows/Mac/Linux - Chrome atau Edge

1. **Buka Website**

   - Buka browser Google Chrome atau Microsoft Edge
   - Kunjungi: `https://pst-bungo.netlify.app` (atau URL deployment Anda)

2. **Lihat Ikon Install**

   - Cari ikon **Install** (⊕ atau ikon komputer dengan panah) di address bar (bilah alamat)
   - Biasanya muncul di sebelah kanan URL

3. **Install Aplikasi**

   - Klik ikon Install
   - Klik **"Instal"** atau **"Install"** pada dialog konfirmasi

4. **Selesai!**
   - Aplikasi akan terbuka di jendela terpisah
   - Ikon aplikasi akan ditambahkan ke menu Start (Windows) atau Applications (Mac)
   - Anda dapat membuat shortcut di desktop jika diinginkan

### Alternatif: Melalui Menu Browser

**Chrome:**

1. Klik ikon **tiga titik vertikal (⋮)** di pojok kanan atas
2. Pilih **"Instal PST Bungo..."** atau **"Install PST Bungo..."**
3. Klik **"Instal"** untuk konfirmasi

**Edge:**

1. Klik ikon **tiga titik horizontal (⋯)** di pojok kanan atas
2. Pilih **"Aplikasi"** → **"Instal situs ini sebagai aplikasi"**
3. Klik **"Instal"** untuk konfirmasi

---

## 🔄 Cara Memperbarui Aplikasi

Aplikasi PST Bungo akan **memperbarui dirinya secara otomatis** ketika ada versi baru tersedia. Anda tidak perlu melakukan apa-apa!

**Cara memaksa pembaruan manual:**

1. Buka aplikasi PST Bungo
2. Tutup aplikasi sepenuhnya
3. Buka kembali aplikasi
4. Aplikasi akan memeriksa dan mengunduh pembaruan jika tersedia

---

## 🗑️ Cara Menghapus Aplikasi

### Android

1. Tekan dan tahan ikon aplikasi PST Bungo di layar utama
2. Pilih **"Hapus"** atau **"Uninstall"**
3. Atau, buka **Settings** → **Apps** → **PST Bungo** → **Uninstall**

### iOS

1. Tekan dan tahan ikon aplikasi PST Bungo di layar utama
2. Pilih **"Remove App"** atau **"Hapus Aplikasi"**
3. Pilih **"Delete from Home Screen"** atau **"Hapus dari Layar Utama"**

### Desktop

**Chrome/Edge:**

1. Buka aplikasi PST Bungo
2. Klik ikon **tiga titik** di pojok kanan atas jendela aplikasi
3. Pilih **"Uninstall PST Bungo"** atau **"Hapus PST Bungo"**
4. Konfirmasi penghapusan

---

## ❓ Troubleshooting

### Tidak Melihat Opsi "Install" atau "Tambahkan ke Layar Utama"

**Kemungkinan penyebab:**

- Aplikasi sudah terinstal di perangkat Anda
- Browser tidak mendukung PWA (gunakan Chrome, Edge, atau Safari)
- Website belum sepenuhnya dimuat (tunggu beberapa detik)
- Anda sedang browsing dalam mode incognito/private

**Solusi:**

- Refresh halaman dan tunggu hingga sepenuhnya dimuat
- Pastikan menggunakan browser yang didukung
- Keluar dari mode incognito/private
- Coba bersihkan cache browser

### Aplikasi Tidak Berfungsi Offline

**Catatan:** Tidak semua fitur dapat bekerja offline karena memerlukan koneksi ke database Supabase. Fitur offline terbatas pada:

- Tampilan halaman yang sudah pernah dibuka
- Aset statis (gambar, ikon, dll)

Untuk fitur yang memerlukan data real-time (seperti pengambilan nomor antrian, login, dll), koneksi internet diperlukan.

### Aplikasi Tidak Memperbarui

1. Tutup aplikasi sepenuhnya
2. Hapus cache aplikasi:
   - **Android:** Settings → Apps → PST Bungo → Storage → Clear Cache
   - **iOS:** Hapus dan instal ulang aplikasi
   - **Desktop:** Klik kanan ikon aplikasi → App info → Clear cache
3. Buka kembali aplikasi

---

## 📞 Bantuan Lebih Lanjut

Jika Anda mengalami masalah dalam instalasi atau penggunaan aplikasi, silakan hubungi:

**BPS Kabupaten Bungo**  
📧 Email: bps1509@bps.go.id  
📱 Telepon: (0747) 21012  
🌐 Website: https://bungokab.bps.go.id

---

## ✅ Checklist Instalasi

- [ ] Website dibuka di browser yang didukung (Chrome/Edge/Safari)
- [ ] Opsi install/tambahkan ke layar utama terlihat
- [ ] Aplikasi berhasil diinstal
- [ ] Ikon aplikasi muncul di layar utama/menu aplikasi
- [ ] Aplikasi dapat dibuka dan berfungsi dengan baik
- [ ] Aplikasi dapat diakses tanpa membuka browser

---

**Terakhir diperbarui:** Januari 2026  
**Versi Panduan:** 1.0
