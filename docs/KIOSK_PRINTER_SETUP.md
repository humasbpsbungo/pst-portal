# Setup Printer Thermal iWare di Kiosk (Armbian)

## Spesifikasi

- **Printer**: iWare Thermal 80mm
- **Koneksi**: USB
- **OS**: Armbian (Linux ARM)
- **Browser**: Chromium/Firefox

## Instalasi Driver & CUPS

### 1. Install CUPS (Common UNIX Printing System)

```bash
sudo apt update
sudo apt install cups cups-client
sudo systemctl enable cups
sudo systemctl start cups
```

### 2. Tambahkan User ke Group lpadmin

```bash
sudo usermod -a -G lpadmin $USER
```

### 3. Akses CUPS Web Interface

Buka browser di kiosk:

```
http://localhost:631
```

### 4. Tambahkan Printer

1. Klik **Administration** → **Add Printer**
2. Pilih printer USB yang terdeteksi (iWare)
3. Pilih driver: **Generic** → **Generic Text-Only Printer** (untuk thermal)
4. Set sebagai **default printer**
5. Test print dari CUPS

### 5. Konfigurasi Browser untuk Auto-Print

#### Chromium (Recommended untuk Kiosk)

Jalankan dengan flag auto-print:

```bash
chromium-browser --kiosk --app=http://localhost:5173/kiosk/registrasi \
  --disable-print-preview \
  --enable-print-browser-process
```

Atau buat file `/etc/chromium-browser/default`:

```
CHROMIUM_FLAGS="--kiosk --app=http://localhost:5173/kiosk/registrasi --disable-print-preview"
```

#### Firefox

1. Buka `about:config`
2. Set preferences:
   - `print.always_print_silent` = true
   - `print.printer_[nama_printer].print_to_file` = false

### 6. Set Default Printer di Linux

```bash
lpoptions -d iWare_Thermal_80mm
```

### 7. Test Print dari Command Line

```bash
echo "Test Print BPS Bungo" | lp
```

## Troubleshooting

### Printer tidak terdeteksi

```bash
# Cek USB devices
lsusb

# Cek printer status
lpstat -p -d

# Restart CUPS
sudo systemctl restart cups
```

### Print dialog tidak muncul

- Pastikan browser tidak block pop-ups
- Cek permission di browser settings
- Gunakan Chromium dengan flag `--disable-print-preview`

### Struk terpotong/format salah

- Pastikan paper size di CUPS = 80mm (Custom)
- Margin = 0
- Orientation = Portrait

## Auto-Start Kiosk Mode

Buat systemd service `/etc/systemd/system/kiosk.service`:

```ini
[Unit]
Description=PST Kiosk
After=network.target

[Service]
Type=simple
User=kiosk
Environment=DISPLAY=:0
ExecStart=/usr/bin/chromium-browser --kiosk --app=http://localhost:5173/kiosk/registrasi --disable-print-preview
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable:

```bash
sudo systemctl enable kiosk
sudo systemctl start kiosk
```

## Catatan Penting

- Struk menggunakan CSS `@media print` dengan ukuran 80mm
- Window.print() akan trigger browser print dialog
- Jika printer sudah di-set default, user tinggal klik "Print"
- Fallback: struk tetap tampil di layar untuk screenshot/foto
- Auto-return ke home setelah 30 detik

## Testing

1. Buka `/kiosk/registrasi` di browser
2. Isi form dan submit
3. Di halaman sukses, klik "Cetak Struk"
4. Print dialog muncul → pilih iWare printer → Print
5. Struk keluar dari printer thermal
