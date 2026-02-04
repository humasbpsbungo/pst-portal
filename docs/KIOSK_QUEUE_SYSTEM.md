# Modifikasi Sistem Antrian Kiosk

## Ringkasan Perubahan

Sistem tiket kiosk telah dimodifikasi menjadi sistem antrian meja pelayanan dengan perubahan berikut:

### 1. **Penambahan Nomor Antrian**

- Setiap tiket kiosk sekarang memiliki nomor antrian dengan format **XX** (01, 02, 03, dst)
- Nomor antrian direset setiap hari (sequential per hari)
- Ditampilkan dengan prominent di struk dan halaman sukses

### 2. **Nomor HP Sebagai Identifier**

- **Nomor HP sekarang WAJIB** untuk registrasi kiosk
- Menggantikan token publik sebagai identifier tiket
- Nomor HP **TIDAK ditampilkan** di struk (hanya digunakan untuk identifikasi internal)
- Validasi: 10-15 digit angka

### 3. **Simplifikasi Form**

- **Dihapus**: Field "Instansi"
- **Dihapus dari struk**: Nama pemohon dan Instansi
- **Ditambahkan**: Validasi nomor HP dengan format Indonesia

### 4. **Tampilan Struk**

- Nomor antrian ditampilkan dengan ukuran besar (text-5xl)
- Token publik dihapus dari tampilan
- Nama pemohon dan instansi dihapus dari tampilan
- Footer diperbarui: "Harap menunggu nomor antrian Anda dipanggil"

## File yang Dimodifikasi

### 1. Database Migration

**File**: `docs/sql/add-queue-number.sql`

- Menambahkan kolom `queue_number` ke tabel `pst_tickets`
- Memperbarui RPC function `pst_create_ticket` untuk generate nomor antrian otomatis
- Menambahkan index untuk performa

### 2. TypeScript Types

**File**: `src/types.ts`

- Menambahkan field `queue_number?: number | null` ke interface `Ticket`

### 3. API Library

**File**: `src/lib/api.ts`

- Memperbarui return type `rpcCreateTicket` untuk menyertakan `queue_number`

### 4. Komponen ThermalReceipt

**File**: `src/components/ThermalReceipt.tsx`

- Interface props diperbarui:
  - ✅ Ditambahkan: `queueNumber: number`
  - ✅ Ditambahkan: `phoneNumber: string` (tidak ditampilkan)
  - ❌ Dihapus: `publicToken`
  - ❌ Dihapus: `requesterName`
  - ❌ Dihapus: `requesterInstitution`
- Tampilan nomor antrian dengan format XX (padding 2 digit)

### 5. Form Registrasi Kiosk

**File**: `src/pages/kiosk/KioskForm.tsx`

- Field "Kontak" diubah menjadi "Nomor HP" (wajib)
- Field "Instansi" dihapus
- Validasi nomor HP: 10-15 digit, hanya angka dan +
- Nomor HP disimpan di `requester_contact`

### 6. Halaman Sukses Kiosk

**File**: `src/pages/kiosk/KioskSuccess.tsx`

- Menampilkan nomor antrian dengan ukuran besar di halaman sukses
- Props ThermalReceipt diperbarui sesuai interface baru

## Cara Menerapkan Perubahan

### 1. Jalankan Migration Database

```sql
-- Jalankan file: docs/sql/add-queue-number.sql
-- di Supabase SQL Editor atau via migration tool
```

### 2. Restart Development Server

```bash
# Server akan otomatis reload dengan perubahan TypeScript
npm run dev
```

### 3. Testing

1. Buka halaman kiosk: `/kiosk/registrasi`
2. Pilih layanan
3. Isi form dengan:
   - Nama: [Nama lengkap]
   - Nomor HP: [081234567890] (wajib, 10-15 digit)
   - Keperluan: [Opsional]
4. Submit dan verifikasi:
   - ✅ Nomor antrian muncul di halaman sukses
   - ✅ Nomor antrian muncul di struk (format XX)
   - ✅ Nama pemohon TIDAK muncul di struk
   - ✅ Instansi TIDAK muncul di struk
   - ✅ Nomor HP TIDAK muncul di struk

## Struktur Data Baru

### Ticket Object

```typescript
{
  id: string;
  ticket_no: string;
  queue_number: number; // BARU: Nomor antrian (1, 2, 3, dst)
  public_token: string; // Masih ada di database, tidak ditampilkan
  service: string;
  requester_name: string; // Ada di database, tidak ditampilkan di struk
  requester_contact: string; // WAJIB: Nomor HP pemohon
  requester_institution: null; // Selalu null untuk kiosk
  received_at: string;
  // ... fields lainnya
}
```

### RPC Response

```typescript
{
  ticket_id: string;
  ticket_no: string;
  public_token: string;
  queue_number: number; // BARU
}
```

## Catatan Penting

1. **Nomor Antrian Reset Harian**: Nomor antrian direset setiap hari (dimulai dari 01)
2. **Nomor HP Wajib**: Validasi memastikan nomor HP 10-15 digit
3. **Privacy**: Nomor HP dan nama pemohon tidak ditampilkan di struk untuk privacy
4. **Backward Compatibility**: Tiket lama tanpa `queue_number` akan menampilkan "00"

## Deployment Checklist

- [ ] Backup database sebelum migration
- [ ] Jalankan migration SQL di Supabase
- [ ] Verify RPC function `pst_create_ticket` updated
- [ ] Test create ticket via kiosk
- [ ] Verify queue number generation
- [ ] Test print functionality
- [ ] Verify nomor HP validation
- [ ] Check struk tidak menampilkan data sensitif

## Troubleshooting

### Error: "queue_number is null"

- Pastikan migration SQL sudah dijalankan
- Verify kolom `queue_number` ada di tabel `pst_tickets`

### Error: "Nomor HP wajib diisi"

- Field nomor HP sekarang required
- Pastikan user mengisi nomor HP dengan format valid

### Nomor antrian tidak sequential

- Check timezone setting di Supabase
- Verify query `date_trunc('day', now())` menggunakan timezone yang benar
