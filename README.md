# PST Portal - Portal Pelayanan Statistik Terpadu

Portal layanan publik BPS Kabupaten Bungo dengan dukungan Progressive Web App (PWA).

---

## ✨ Features

- 📱 **Progressive Web App** - Install sebagai aplikasi native
- 🔄 **Auto-Update** - Pembaruan otomatis tanpa instalasi ulang
- 📴 **Offline Support** - Beberapa fitur tetap berfungsi offline
- 🎨 **Modern UI** - Desain responsif dan user-friendly
- 🔐 **Secure** - Autentikasi dengan Supabase
- 🎫 **Queue System** - Sistem antrian terintegrasi

---

## 📱 PWA Installation

Aplikasi ini dapat diinstal di perangkat Android, iOS, dan Desktop.

**Panduan Instalasi:**

- 📄 [Panduan Instalasi untuk Pengguna](./docs/PANDUAN_INSTALASI_PWA.md) (Bahasa Indonesia)
- 📄 [PWA Technical Guide](./docs/PWA_TECHNICAL_GUIDE.md) (For Developers)
- 📄 [PWA Quick Start](./docs/PWA_QUICK_START.md) (Testing & Deployment)

---

## 🗂️ Halaman yang Tersedia

### Public PWA

- `/` - Beranda
- `/layanan` - Daftar layanan dari CMS (Supabase)
- `/form/:serviceType` - Form layanan (RPC `pst_create_ticket`)
- `/lacak` - Lacak tiket (RPC `pst_get_ticket_public`)
- `/info` - Panduan + kontak
- `/dev/db-test` - Debug koneksi Supabase

### Kiosk

- `/kiosk/registrasi` - Halaman utama kiosk
- `/kiosk/registrasi/form` - Form registrasi tiket
- `/kiosk/registrasi/sukses` - Konfirmasi & cetak struk

### Admin

- `/admin/login` - Login admin/petugas
- `/admin/dashboard` - Dashboard admin (role-based)
- `/admin/cms/*` - Content Management System

### Display

- `/display/info` - Display informasi layanan

---

## 🚀 Setup

### 1. Clone & Install

```bash
git clone <repository-url>
cd pst-portal
npm install
```

### 2. Environment Variables

Copy `.env.example` → `.env` dan isi:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Run Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

Output akan berada di folder `dist/` dengan PWA features enabled.

---

## 📚 Documentation

- [Deployment Guide](./DEPLOYMENT_GUIDE.md) - Panduan deploy ke Netlify
- [BPS API Setup](./docs/BPS_API_SETUP.md) - Integrasi BPS Web API
- [Security Checklist](./SECURITY_CHECKLIST.md) - Keamanan aplikasi
- [PWA Installation Guide](./docs/PANDUAN_INSTALASI_PWA.md) - Panduan instalasi PWA
- [PWA Technical Guide](./docs/PWA_TECHNICAL_GUIDE.md) - Dokumentasi teknis PWA

---

## 🛠️ Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **PWA:** vite-plugin-pwa (Workbox)
- **Deployment:** Netlify
- **Icons:** Lucide React

---

## 📦 Project Structure

```
pst-portal/
├── public/
│   ├── icons/              # PWA icons
│   ├── offline.html        # Offline fallback page
│   └── ...
├── src/
│   ├── components/         # React components
│   ├── pages/             # Page components
│   ├── lib/               # Utilities & API clients
│   └── main.tsx           # App entry point
├── docs/                  # Documentation
├── netlify/               # Netlify Functions
├── vite.config.ts         # Vite + PWA config
└── package.json
```

---

## 🔐 Security

- ✅ Environment variables untuk API keys
- ✅ Row Level Security (RLS) di Supabase
- ✅ Role-based access control
- ✅ HTTPS required untuk PWA
- ✅ Secure authentication dengan Supabase Auth

---

## 🚢 Deployment

Deploy ke Netlify:

```bash
# Using Netlify CLI
netlify deploy --prod

# Or use deploy script
.\deploy.ps1
```

Lihat [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) untuk detail lengkap.

---

## 📱 Browser Support

| Platform | Browser     | PWA Support |
| -------- | ----------- | ----------- |
| Android  | Chrome      | ✅ Full     |
| Android  | Edge        | ✅ Full     |
| iOS      | Safari      | ✅ Full     |
| Desktop  | Chrome/Edge | ✅ Full     |

---

## 📞 Support

**BPS Kabupaten Bungo**  
📧 Email: bps1509@bps.go.id  
📱 Telepon: (0747) 21012  
🌐 Website: https://bungokab.bps.go.id

---

## 📄 License

© 2026 BPS Kabupaten Bungo. All rights reserved.

---

**Last Updated:** January 2026  
**Version:** 1.0.0  
**Status:** ✅ Production Ready
