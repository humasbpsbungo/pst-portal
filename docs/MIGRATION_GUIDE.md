# Panduan Menjalankan Migration Queue Number

## ✅ Migration Script Sudah Diperbaiki!

File `docs/sql/add-queue-number.sql` sudah diperbaiki untuk mengatasi error:

- ✅ Menambahkan `DROP FUNCTION` sebelum `CREATE OR REPLACE`
- ✅ Menghapus `requester_email` yang tidak diperlukan

## Langkah-langkah Menjalankan Migration:

### 1. Buka Supabase SQL Editor

1. Login ke https://supabase.com
2. Pilih project Anda
3. Klik **SQL Editor** di sidebar kiri
4. Klik **New Query**

### 2. Copy-Paste Migration Script

Copy seluruh isi file `docs/sql/add-queue-number.sql` dan paste ke SQL Editor

### 3. Jalankan Migration

1. Klik tombol **Run** atau tekan `Ctrl+Enter`
2. Tunggu hingga selesai
3. Verifikasi tidak ada error

### 4. Verifikasi Migration Berhasil

Jalankan query berikut untuk memastikan kolom dan function sudah dibuat:

```sql
-- Cek kolom queue_number
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'pst_tickets'
  AND column_name = 'queue_number';

-- Cek function pst_create_ticket
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_name = 'pst_create_ticket';
```

## Testing Setelah Migration

### 1. Test via Kiosk (Recommended)

1. Buka aplikasi: http://localhost:5173/kiosk/registrasi
2. Pilih layanan
3. Isi form:
   - **Nama**: Test User 1
   - **Nomor HP**: 081234567890 (WAJIB)
   - **Keperluan**: Testing sistem antrian
4. Submit
5. **Verifikasi**:
   - ✅ Nomor antrian muncul (format: 01, 02, dst)
   - ✅ Struk tidak menampilkan nama pemohon
   - ✅ Struk tidak menampilkan nomor HP
   - ✅ Struk tidak menampilkan instansi

### 2. Test Sequential Queue Number

1. Buat tiket kedua dengan data berbeda
2. Verifikasi nomor antrian bertambah (01 → 02)

### 3. Test Admin Panel

1. Login sebagai admin:
   - Email: admin@bps.go.id
   - Password: Admin123
2. Navigasi ke halaman kelola tiket
3. Verifikasi tiket baru muncul dengan queue_number

### 4. Verifikasi Database

Jalankan query di Supabase SQL Editor:

```sql
-- Lihat tiket hari ini dengan queue number
SELECT
    ticket_no,
    queue_number,
    requester_name,
    requester_contact,
    service,
    status,
    received_at
FROM public.pst_tickets
WHERE DATE(received_at) = CURRENT_DATE
ORDER BY queue_number;
```

**Expected Result**:

- queue_number sequential: 1, 2, 3, dst
- requester_contact berisi nomor HP
- requester_institution NULL untuk tiket kiosk

## Troubleshooting

### Error: "cannot change return type of existing function"

**Solusi**: Migration script sudah diperbaiki dengan `DROP FUNCTION` di line 18.

### Error: "column requester_email does not exist"

**Solusi**: Migration script sudah diperbaiki, `requester_email` sudah dihapus.

### Queue number tidak muncul

**Solusi**:

1. Pastikan migration sudah dijalankan
2. Refresh browser (Ctrl+F5)
3. Cek console browser untuk error

### Nomor HP tidak wajib

**Solusi**:

1. Pastikan file `KioskForm.tsx` sudah diupdate
2. Restart dev server jika perlu

## Checklist Migration

- [ ] Backup database (optional tapi recommended)
- [ ] Jalankan migration SQL di Supabase
- [ ] Verifikasi kolom `queue_number` ada
- [ ] Verifikasi function `pst_create_ticket` updated
- [ ] Test buat tiket via kiosk
- [ ] Verifikasi nomor antrian muncul
- [ ] Verifikasi struk tidak tampilkan data sensitif
- [ ] Test sequential queue number
- [ ] Test admin panel kelola tiket
- [ ] Verifikasi data di database

## Next Steps

Setelah migration berhasil:

1. ✅ Test create ticket via kiosk
2. ✅ Test print thermal receipt
3. ✅ Test admin panel
4. ✅ Monitor production untuk memastikan tidak ada issue
5. 📝 Update dokumentasi user manual jika diperlukan
