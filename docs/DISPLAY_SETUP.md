# Setup Display Ruang Pelayanan

## Spesifikasi

- **Resolusi**: 1920x1080 (Full HD)
- **Perangkat**: TV/Monitor di ruang pelayanan PST
- **Browser**: Chrome/Chromium (recommended)
- **Mode**: Full-screen, auto-refresh

## Akses Display

### URL

```
http://localhost:5173/display/ruang
```

Atau production:

```
https://pst-bungo.netlify.app/display/ruang
```

## Setup Awal

### 1. Login Petugas/Admin

Display memerlukan autentikasi untuk akses data tiket. Gunakan akun petugas atau admin yang sudah terdaftar di Supabase Auth.

**Flow:**

1. Buka `/display/ruang`
2. Jika belum login → redirect ke `/admin/login?redirect=/display/ruang`
3. Login dengan email & password petugas/admin
4. Setelah login → otomatis kembali ke `/display/ruang`

### 2. Konfigurasi Browser (Chromium/Chrome)

#### Full-Screen Kiosk Mode

```bash
chromium-browser --kiosk --app=http://localhost:5173/display/ruang \
  --start-fullscreen \
  --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-restore-session-state
```

#### Auto-Start pada Boot (systemd)

Buat file `/etc/systemd/system/display-ruang.service`:

```ini
[Unit]
Description=PST Display Ruang Pelayanan
After=network.target

[Service]
Type=simple
User=display
Environment=DISPLAY=:0
ExecStart=/usr/bin/chromium-browser --kiosk --app=http://localhost:5173/display/ruang --start-fullscreen
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable & start:

```bash
sudo systemctl enable display-ruang
sudo systemctl start display-ruang
```

### 3. Prevent Screen Sleep (Linux)

```bash
# Disable screen blanking
xset s off
xset -dpms
xset s noblank

# Add to autostart
echo "xset s off -dpms" >> ~/.xinitrc
```

## Fitur Display

### Header Bar

- **Judul**: "Layanan Statistik Terpadu — BPS Kabupaten Bungo"
- **Jam Real-time**: Update setiap 1 detik (WIB)
- **Tanggal**: Format Indonesia lengkap
- **Status Koneksi**: Online/Offline indicator
- **Logout**: Tombol kecil di pojok kanan (semi-hidden)

### Konten Utama (2 Kolom)

#### Kolom Kiri (60%) - Info Layanan

- **Notice Carousel**:
  - Menampilkan notice aktif dari `pst_home_notice`
  - Auto-rotate setiap 8 detik dengan fade animation
  - Indikator dot di bawah untuk multiple notices
- **Running Text (Marquee)**:
  - Gabungan title/content dari semua notice
  - Animasi scroll horizontal continuous
  - Fallback: "Selamat datang. Silakan registrasi layanan offline di kiosk."

#### Kolom Kanan (40%) - Registrasi Hari Ini

- **Daftar Tiket**:
  - 12 tiket terbaru hari ini (filter: `received_at >= startOfDay`)
  - Urutan: terbaru di atas
  - Tampilan per tiket:
    - Nomor tiket (font mono, besar)
    - Status badge (warna-warni dengan icon)
    - Service name
    - Channel (kiosk/pwa/wa/zoom/surat/wbs/sp4n)
    - Waktu registrasi (HH:MM)
  - Empty state jika belum ada tiket
- **Panduan Singkat**:
  - Jam layanan
  - Simpan tiket & token
  - Kontak konsultasi

### Footer

- Alamat kantor
- Email & WhatsApp
- URL portal PWA

## Auto-Refresh

### Data Polling

- **Interval**: 20 detik
- **Data yang di-refresh**:
  - Active notices dari `pst_home_notice`
  - Today's tickets dari `pst_tickets`

### Real-time Updates (Opsional)

Untuk update lebih responsif, bisa gunakan Supabase Realtime:

```typescript
// Di RoomDisplay.tsx, tambahkan:
useEffect(() => {
  const channel = supabase
    .channel("display-updates")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "pst_tickets" },
      () => loadData()
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}, []);
```

## Troubleshooting

### Display tidak muncul / redirect loop

- Pastikan sudah login dengan akun petugas/admin
- Cek RLS policy di `pst_tickets` dan `pst_home_notice`
- Cek console browser untuk error

### Data tidak muncul

- Pastikan ada data di `pst_home_notice` dengan `is_active = true`
- Pastikan ada tiket hari ini di `pst_tickets`
- Cek network tab untuk error API

### Jam tidak akurat

- Pastikan timezone server/PC sudah WIB (Asia/Jakarta)
- Cek `formatTime()` dan `formatDate()` di `src/lib/display.ts`

### Marquee tidak jalan

- Cek CSS animation di `src/styles.css`
- Pastikan browser support CSS animations

### Logout tidak sengaja

- Tombol logout di pojok kanan atas (opacity 30%)
- Bisa di-hide dengan CSS jika perlu:
  ```css
  .display-logout {
    display: none;
  }
  ```

## Maintenance

### Update Notice

1. Login ke `/admin/cms/notices`
2. Edit/tambah notice
3. Set `is_active = true` dan `sort_order`
4. Display akan auto-refresh dalam 20 detik

### Monitor Tiket

Display akan otomatis menampilkan tiket baru yang masuk hari ini.

### Restart Display

Jika perlu restart:

```bash
sudo systemctl restart display-ruang
```

## Catatan Penting

- Display harus tetap login (session persisten)
- Hindari burn-in: notice rotation + animasi halus
- Font besar untuk readability dari jarak jauh
- Kontras tinggi untuk visibility
- Auto-refresh untuk data real-time

## Customization

### Ubah Interval Refresh

Edit `RoomDisplay.tsx`:

```typescript
const interval = setInterval(loadData, 20000); // 20 detik
```

### Ubah Durasi Notice Carousel

```typescript
const interval = setInterval(() => {
  setCurrentNoticeIndex((prev) => (prev + 1) % notices.length);
}, 8000); // 8 detik
```

### Ubah Jumlah Tiket Ditampilkan

```typescript
fetchTodayTickets(12); // 12 tiket
```

### Ubah Footer Info

Edit hardcoded text di `RoomDisplay.tsx` footer section.
