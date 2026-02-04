# Thermal Receipt Design - Simplified Version

## � Design Specification

Thermal receipt yang sangat simpel dan fokus pada informasi penting saja.

## 🎨 Visual Layout

```
================================
  PELAYANAN STATISTIK TERPADU
     BPS KABUPATEN BUNGO
================================
Kode Tiket : PST-20260107-XXXX
================================


      NOMOR ANTRIAN
          01


================================

     Waktu Registrasi
   07/01/2026, 14:37 WIB

================================
```

## 📐 Component Breakdown

### 1. Header (Top)

- **Text**: "PELAYANAN STATISTIK TERPADU" (line 1)
- **Text**: "BPS KABUPATEN BUNGO" (line 2)
- **Style**:
  - Font: Bold
  - Alignment: Center
  - Size: Small-Medium
  - Line height: Tight

### 2. Kode Tiket

- **Label**: "Kode Tiket" (small, gray)
- **Value**: Nomor tiket (PST-20260107-XXXX)
- **Style**:
  - Font: Monospace, Bold
  - Alignment: Center
  - Size: Small-Medium

### 3. Nomor Antrian ⭐ (PROMINENT)

- **Label**: "NOMOR ANTRIAN" (small, gray)
- **Value**: Nomor antrian dengan format XX (01, 02, dst)
- **Style**:
  - Font: Black (extra bold)
  - Alignment: Center
  - Size: **5rem (80px)** - 5x lebih besar dari text lain
  - Line height: None (compact)
  - Tracking: Wide

### 4. Waktu Registrasi

- **Label**: "Waktu Registrasi" (small, gray)
- **Value**: Formatted datetime (07/01/2026, 14:37 WIB)
- **Style**:
  - Font: Semibold
  - Alignment: Center
  - Size: Small-Medium

## � Sizing Reference

| Element           | Font Size       | Relative Size |
| ----------------- | --------------- | ------------- |
| Header            | 14-16px         | 1x (base)     |
| Kode Tiket        | 14px            | 1x            |
| **Nomor Antrian** | **80px (5rem)** | **5x** ⭐     |
| Waktu Registrasi  | 14px            | 1x            |
| Labels            | 12px            | 0.75x         |

## 🎯 Key Features

1. ✅ **Minimal Information**: Hanya 4 elemen penting
2. ✅ **Prominent Queue Number**: Nomor antrian 5x lebih besar
3. ✅ **Clean Layout**: Separator jelas antar section
4. ✅ **Easy to Read**: Semua text center-aligned
5. ✅ **Print-Friendly**: Optimized untuk thermal printer 80mm

## �️ Print Specifications

- **Paper Width**: 80mm (standard thermal)
- **Font**: System default (monospace untuk kode tiket)
- **Alignment**: All center
- **Margins**: Minimal
- **Line Breaks**: Clear separators (===)

## 💡 Design Rationale

### Why This Design?

1. **Nomor Antrian Besar**:

   - User bisa langsung lihat nomor mereka dari jarak jauh
   - Mudah dibaca oleh petugas yang memanggil antrian
   - Menjadi fokus utama struk

2. **Minimal Information**:

   - Mengurangi paper waste
   - Faster printing
   - Fokus pada informasi yang benar-benar dibutuhkan

3. **Kode Tiket**:

   - Untuk tracking online (dengan nomor HP)
   - Backup identifier jika ada masalah

4. **Waktu Registrasi**:
   - Bukti kapan user datang
   - Untuk monitoring queue time

## 🔄 Information Flow

```
User Registrasi
      ↓
Print Struk
      ↓
User Lihat Nomor Antrian (BESAR)
      ↓
User Tunggu Dipanggil
      ↓
(Optional) Track via Web dengan Kode Tiket + HP
```

## � Responsive Behavior

### On Screen (Preview)

- Nomor antrian: `text-[5rem]` (80px)
- Responsive di container

### On Print

- Semua ukuran tetap
- Optimized untuk 80mm thermal paper
- Black & white only

## 🎨 CSS Classes Used

```css
/* Header */
.text-sm.leading-tight       /* PELAYANAN STATISTIK TERPADU */
/* PELAYANAN STATISTIK TERPADU */
/* PELAYANAN STATISTIK TERPADU */
/* PELAYANAN STATISTIK TERPADU */
.text-base.leading-tight     /* BPS KABUPATEN BUNGO */

/* Kode Tiket */
.text-xs.text-gray-600       /* Label */
.font-mono.font-bold.text-sm /* Value */

/* Nomor Antrian */
.text-sm.text-gray-600       /* Label */
.text-[5rem].font-black      /* Value - 5x BIGGER */
.leading-none.tracking-wider /* Compact & wide */

/* Waktu Registrasi */
.text-xs.text-gray-600       /* Label */
.font-semibold.text-sm       /* Value */

/* Separators */
.separator; /* ======== */
```

## ✅ Checklist

- [x] Header dengan nama instansi
- [x] Kode tiket untuk tracking
- [x] Nomor antrian 5x lebih besar
- [x] Waktu registrasi
- [x] Separator jelas antar section
- [x] All center-aligned
- [x] Minimal & clean design
- [x] Print-optimized

## 🚀 Implementation

File: `src/components/ThermalReceipt.tsx`

**Props Required**:

- `ticketNo`: string
- `queueNumber`: number
- `phoneNumber`: string (not displayed)
- `service`: string (not displayed)
- `createdAt`: string

**Output**: Minimal thermal receipt dengan nomor antrian prominent

## � Example Output

```
================================
  PELAYANAN STATISTIK TERPADU
     BPS KABUPATEN BUNGO
================================

        Kode Tiket
     PST-20260107-A1B2

================================


      NOMOR ANTRIAN
          03


================================

     Waktu Registrasi
   07 Januari 2026, 14:37 WIB

================================
```

---

**Design Philosophy**: Less is More. Focus on what matters most - the queue number.
