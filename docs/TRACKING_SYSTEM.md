# Sistem Tracking Tiket dengan Nomor HP

## 📱 Overview

Sistem tracking telah diupdate untuk mendukung **dual method**:

1. **Nomor HP** - untuk tiket kiosk (offline)
2. **Token** - untuk tiket PWA/online (backward compatibility)

User cukup memasukkan **Nomor Tiket + Nomor HP/Token**, sistem akan otomatis mendeteksi dan menggunakan method yang sesuai.

## 🎯 Fitur Utama

### 1. **Auto-Detection**

- Sistem otomatis mendeteksi apakah input adalah nomor HP atau token
- Jika input berupa 10-15 digit angka → coba tracking dengan HP
- Jika tidak ditemukan atau bukan HP → coba tracking dengan token

### 2. **Dual Compatibility**

- **Tiket Kiosk**: Tracking dengan Nomor Tiket + Nomor HP
- **Tiket PWA**: Tracking dengan Nomor Tiket + Token (tetap didukung)

### 3. **Queue Number Display**

- Nomor antrian ditampilkan di hasil tracking (hanya untuk tiket kiosk)
- Format: XX (01, 02, 03, dst)

## 📋 File yang Dimodifikasi

### 1. Database Migration

**File**: `docs/sql/update-tracking-phone.sql`

- RPC function baru: `pst_get_ticket_by_phone(ticket_no, phone)`
- Tetap mempertahankan: `pst_get_ticket_public(ticket_no, token)` untuk backward compatibility

### 2. TypeScript Types

**File**: `src/types.ts`

- Menambahkan `queue_number?: number | null` ke `PublicTicket`

### 3. API Library

**File**: `src/lib/api.ts`

- Fungsi baru: `rpcGetTicketByPhone(ticketNo, phone)`
- Fungsi lama tetap ada: `rpcGetTicketPublic(ticketNo, token)`

### 4. Track Page

**File**: `src/pages/Track.tsx`

- Label berubah: "Token" → "Nomor HP / Token"
- Auto-detection logic
- Menampilkan nomor antrian untuk tiket kiosk

### 5. Thermal Receipt

**File**: `src/components/ThermalReceipt.tsx`

- Menambahkan info tracking di footer
- Instruksi: "Gunakan No. Tiket + Nomor HP Anda"

## 🚀 Cara Deploy

### 1. Jalankan Migration SQL

```bash
# Di Supabase SQL Editor, jalankan:
# docs/sql/update-tracking-phone.sql
```

### 2. Restart Development Server

```bash
# Server akan auto-reload dengan perubahan TypeScript
npm run dev
```

### 3. Testing

#### Test Tracking dengan Nomor HP (Tiket Kiosk)

1. Buka: http://localhost:5173/track
2. Input:
   - **Nomor Tiket**: PST-20260107-XXXX
   - **Nomor HP / Token**: 081234567890
3. Klik "Lacak Sekarang"
4. **Verifikasi**:
   - ✅ Tiket ditemukan
   - ✅ Nomor antrian ditampilkan (jika tiket kiosk)
   - ✅ Status, layanan, tanggal diterima ditampilkan

#### Test Tracking dengan Token (Tiket PWA)

1. Buka: http://localhost:5173/track
2. Input:
   - **Nomor Tiket**: PST-20260107-YYYY
   - **Nomor HP / Token**: ABCD1234 (token)
3. Klik "Lacak Sekarang"
4. **Verifikasi**:
   - ✅ Tiket ditemukan (jika token benar)
   - ✅ Nomor antrian TIDAK ditampilkan (tiket PWA)

## 🔍 Logic Flow

```typescript
// User input: ticket_no + identifier

1. Cek apakah identifier adalah nomor HP
   - Regex: /^[\d+]{10,15}$/

2. Jika YA (nomor HP):
   - Panggil: rpcGetTicketByPhone(ticket_no, phone)
   - Jika ditemukan → return data
   - Jika tidak → lanjut ke step 3

3. Jika TIDAK atau tidak ditemukan:
   - Panggil: rpcGetTicketPublic(ticket_no, token)
   - Jika ditemukan → return data
   - Jika tidak → error: "Tiket tidak ditemukan"
```

## 📊 Database Schema

### RPC Function: `pst_get_ticket_by_phone`

```sql
CREATE OR REPLACE FUNCTION public.pst_get_ticket_by_phone(
    p_ticket_no text,
    p_phone text
)
RETURNS TABLE (
    ticket_no text,
    service text,
    channel text,
    status text,
    subject text,
    description text,
    received_at timestamptz,
    queue_number integer
)
```

**Parameters**:

- `p_ticket_no`: Nomor tiket (PST-20260107-XXXX)
- `p_phone`: Nomor HP pemohon (081234567890)

**Returns**: Data tiket jika kombinasi benar

## 🎫 Thermal Receipt Update

Struk sekarang menampilkan:

```
================================
       NOMOR ANTRIAN
            01
--------------------------------
No. Tiket: PST-20260107-XXXX
--------------------------------
Layanan: Konsultasi Statistik
Waktu Registrasi: 07/01/2026 14:20
--------------------------------
STATUS: MENUNGGU
Simpan struk ini sebagai bukti.
Harap menunggu nomor antrian
Anda dipanggil.
--------------------------------
CEK STATUS TIKET:
pst.bungokab.bps.go.id/track
Gunakan No. Tiket + Nomor HP Anda
================================
Terima kasih atas kepercayaan Anda
```

## 🔐 Security

### Nomor HP sebagai Identifier

- ✅ **Aman**: Kombinasi Nomor Tiket + Nomor HP unik
- ✅ **User-friendly**: User mudah ingat nomor HP mereka
- ✅ **Privacy**: Nomor HP tidak ditampilkan di struk

### Backward Compatibility

- ✅ Tiket lama dengan token tetap bisa dilacak
- ✅ Tidak ada breaking changes untuk user existing

## 📝 User Guide

### Untuk User Kiosk

1. Ambil struk setelah registrasi
2. Catat **Nomor Tiket** dan ingat **Nomor HP** Anda
3. Buka: pst.bungokab.bps.go.id/track
4. Masukkan Nomor Tiket + Nomor HP
5. Lihat status tiket dan nomor antrian Anda

### Untuk User PWA/Online

1. Simpan **Nomor Tiket** dan **Token** dari email/notifikasi
2. Buka: pst.bungokab.bps.go.id/track
3. Masukkan Nomor Tiket + Token
4. Lihat status tiket Anda

## 🐛 Troubleshooting

### Error: "Tiket tidak ditemukan"

**Penyebab**:

- Nomor tiket salah
- Nomor HP/token salah
- Kombinasi tidak cocok

**Solusi**:

1. Periksa kembali nomor tiket di struk
2. Pastikan nomor HP yang digunakan saat registrasi
3. Untuk tiket online, gunakan token bukan nomor HP

### Nomor antrian tidak muncul

**Penyebab**: Tiket bukan dari kiosk (tiket PWA/online)

**Solusi**: Normal, nomor antrian hanya untuk tiket kiosk

### Auto-detection tidak bekerja

**Penyebab**: Format nomor HP tidak standar

**Solusi**:

- Gunakan format: 081234567890 (tanpa spasi/dash)
- Atau gunakan token jika tiket dari PWA

## ✅ Deployment Checklist

- [ ] Backup database
- [ ] Jalankan migration: `update-tracking-phone.sql`
- [ ] Verify RPC function `pst_get_ticket_by_phone` created
- [ ] Test tracking dengan nomor HP (tiket kiosk)
- [ ] Test tracking dengan token (tiket PWA)
- [ ] Verify auto-detection bekerja
- [ ] Verify nomor antrian muncul untuk tiket kiosk
- [ ] Test di berbagai device (mobile, desktop)
- [ ] Update user documentation

## 🎉 Benefits

1. ✅ **User-friendly**: User tidak perlu ingat token, cukup nomor HP
2. ✅ **Backward compatible**: Tiket lama tetap bisa dilacak
3. ✅ **Flexible**: Support dual method (HP & token)
4. ✅ **Secure**: Kombinasi unik untuk setiap tiket
5. ✅ **Informative**: Menampilkan nomor antrian untuk tiket kiosk
