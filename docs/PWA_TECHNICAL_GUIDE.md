# 🚀 PWA Technical Guide - PST Portal

This document provides technical details about the Progressive Web App (PWA) implementation for the PST Portal application.

---

## 📋 Overview

The PST Portal is configured as a Progressive Web App using `vite-plugin-pwa`, providing:

- **Offline Support** - Service Worker caching strategy
- **Installability** - Add to home screen on all platforms
- **Auto-updates** - Automatic service worker updates
- **Native-like Experience** - Standalone display mode

---

## 🛠️ Technical Stack

- **Build Tool:** Vite 5.x
- **PWA Plugin:** `vite-plugin-pwa` (Workbox-based)
- **Service Worker:** Auto-generated with Workbox
- **Manifest:** Auto-generated from config

---

## 📦 Installation

The PWA plugin is already installed. If you need to reinstall:

```bash
npm install vite-plugin-pwa --save-dev
```

---

## ⚙️ Configuration

### Vite Config (`vite.config.ts`)

```typescript
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "icons/*.png", "offline.html"],

      // Workbox configuration
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"],
        navigateFallback: "/offline.html",
        navigateFallbackDenylist: [/^\/api/],

        // Runtime caching strategies
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
            },
          },
          // ... more caching strategies
        ],
      },

      // Web App Manifest
      manifest: {
        name: "Portal Pelayanan Statistik Terpadu",
        short_name: "PST Bungo",
        description: "Portal Pelayanan Statistik Terpadu BPS Kabupaten Bungo",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait-primary",
        background_color: "#0b3a75",
        theme_color: "#0b3a75",
        categories: ["government", "productivity", "utilities"],
        icons: [
          {
            src: "/icons/pwa-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/icons/pwa-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});
```

---

## 📁 File Structure

```
pst-portal/
├── public/
│   ├── icons/
│   │   ├── pwa-192.png       # 192x192 app icon
│   │   └── pwa-512.png       # 512x512 app icon
│   ├── offline.html          # Offline fallback page
│   └── favicon.ico
├── dist/                     # Build output (generated)
│   ├── sw.js                 # Service Worker (auto-generated)
│   ├── manifest.webmanifest  # Web App Manifest (auto-generated)
│   └── ...
├── vite.config.ts            # PWA configuration
└── index.html                # PWA meta tags
```

---

## 🎨 Assets

### Required Icons

| File          | Size      | Purpose                           |
| ------------- | --------- | --------------------------------- |
| `pwa-192.png` | 192×192px | Android, Chrome, smaller displays |
| `pwa-512.png` | 512×512px | High-res displays, splash screens |

**Icon Guidelines:**

- Format: PNG with transparency
- Purpose: `any maskable` (works on all platforms)
- Background: Should include background color (#0b3a75)
- Design: Simple, recognizable at small sizes

### Offline Page

`public/offline.html` - Displayed when:

- User is offline
- Network request fails
- Service worker cannot fetch resource

**Features:**

- Auto-reload when connection restored
- Modern, branded design
- Indonesian language
- Connection status indicator

---

## 🔄 Caching Strategies

### 1. **Precaching** (Build-time)

All static assets are cached during installation:

- JavaScript bundles
- CSS files
- HTML pages
- Images (PNG, SVG, WebP)
- Icons

### 2. **Runtime Caching**

#### Google Fonts (CacheFirst)

```javascript
{
  urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
  handler: "CacheFirst",
  expiration: { maxAgeSeconds: 31536000 }, // 1 year
}
```

#### Font Files (CacheFirst)

```javascript
{
  urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
  handler: "CacheFirst",
  expiration: { maxAgeSeconds: 31536000 }, // 1 year
}
```

### 3. **Navigation Fallback**

- Failed navigation requests → `/offline.html`
- API requests (`/api/*`) are excluded from fallback

---

## 🚀 Build & Deploy

### Development

```bash
# Run dev server (PWA features limited in dev mode)
npm run dev

# Preview production build with PWA features
npm run build
npm run preview
```

### Production Build

```bash
# Build for production
npm run build

# Output directory: dist/
# - Contains service worker (sw.js)
# - Contains manifest (manifest.webmanifest)
# - All assets are hashed for cache busting
```

### Deploy to Netlify

The app is configured for Netlify deployment via `netlify.toml`:

```toml
[build]
  publish = "dist"
  command = "npm run build"

[[headers]]
  for = "/manifest.webmanifest"
  [headers.values]
    Content-Type = "application/manifest+json"
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/sw.js"
  [headers.values]
    Content-Type = "application/javascript"
    Cache-Control = "public, max-age=0, must-revalidate"
```

**Deploy command:**

```bash
# Using Netlify CLI
netlify deploy --prod

# Or use the deploy script
.\deploy.ps1
```

---

## 🔍 Testing PWA Features

### Chrome DevTools

1. **Open DevTools** (F12)
2. **Application Tab**

   - **Manifest:** Verify app name, icons, colors
   - **Service Workers:** Check registration status
   - **Storage:** View cached assets
   - **Offline:** Test offline functionality

3. **Lighthouse Tab**
   - Run PWA audit
   - Check installability
   - Verify best practices

### Testing Checklist

- [ ] Service worker registers successfully
- [ ] Manifest loads without errors
- [ ] Icons display correctly (192px and 512px)
- [ ] Install prompt appears on supported browsers
- [ ] App installs successfully on mobile/desktop
- [ ] Offline page displays when network is unavailable
- [ ] App updates automatically when new version deployed
- [ ] Theme color applies correctly
- [ ] Standalone mode works (no browser UI)

---

## 📱 Platform-Specific Features

### Android

- ✅ Add to Home Screen
- ✅ Splash screen (auto-generated from icons)
- ✅ Status bar theming
- ✅ Standalone display mode

### iOS (Safari)

- ✅ Add to Home Screen
- ✅ Apple touch icon
- ✅ Status bar styling
- ⚠️ Limited service worker support
- ⚠️ No install prompt (manual only)

### Desktop (Chrome/Edge)

- ✅ Install prompt in address bar
- ✅ Standalone window
- ✅ App shortcuts
- ✅ Window controls overlay

---

## 🔧 Customization

### Update App Name

Edit `vite.config.ts`:

```typescript
manifest: {
  name: "Your Full App Name",
  short_name: "Short Name",
}
```

### Change Theme Color

Edit `vite.config.ts`:

```typescript
manifest: {
  background_color: "#your-color",
  theme_color: "#your-color",
}
```

Also update in `index.html`:

```html
<meta name="theme-color" content="#your-color" />
```

### Add More Icons

```typescript
icons: [
  { src: "/icons/icon-72.png", sizes: "72x72", type: "image/png" },
  { src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
  { src: "/icons/icon-128.png", sizes: "128x128", type: "image/png" },
  // ... more sizes
];
```

### Custom Offline Page

Edit `public/offline.html` to match your branding and messaging.

---

## 🐛 Troubleshooting

### Service Worker Not Registering

**Check:**

1. HTTPS is required (or localhost)
2. Service worker file is in root of `dist/`
3. No console errors
4. Browser supports service workers

**Solution:**

```bash
# Clear cache and rebuild
rm -rf dist node_modules/.vite
npm run build
```

### Icons Not Displaying

**Check:**

1. Icons exist in `public/icons/`
2. Correct file names (`pwa-192.png`, `pwa-512.png`)
3. Correct sizes (192×192, 512×512)
4. PNG format

**Solution:**

```bash
# Verify icon files
ls public/icons/
```

### App Not Updating

**Cause:** Service worker caching old version

**Solution:**

1. Update version in `package.json`
2. Rebuild: `npm run build`
3. Clear browser cache
4. Unregister old service worker in DevTools
5. Hard refresh (Ctrl+Shift+R)

### Offline Page Not Showing

**Check:**

1. `offline.html` exists in `public/`
2. `navigateFallback` is set in workbox config
3. Service worker is active

---

## 📊 Performance Optimization

### Reduce Bundle Size

```bash
# Analyze bundle
npm run build -- --mode production

# Check dist/ folder sizes
du -sh dist/*
```

### Optimize Images

- Use WebP format for photos
- Use SVG for icons/logos
- Compress PNG icons
- Lazy load images

### Cache Strategy Best Practices

1. **Static Assets:** CacheFirst (long expiration)
2. **API Calls:** NetworkFirst (fresh data priority)
3. **Images:** CacheFirst with size limits
4. **HTML:** NetworkFirst with cache fallback

---

## 🔐 Security Considerations

### HTTPS Required

PWA features require HTTPS in production:

- Service workers only work over HTTPS
- Exception: `localhost` for development

### Content Security Policy

Add CSP headers in `netlify.toml`:

```toml
[[headers]]
  for = "/*"
  [headers.values]
    Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com;"
```

---

## 📚 Resources

- [Vite PWA Plugin Docs](https://vite-pwa-org.netlify.app/)
- [Workbox Documentation](https://developer.chrome.com/docs/workbox/)
- [Web App Manifest Spec](https://www.w3.org/TR/appmanifest/)
- [PWA Best Practices](https://web.dev/pwa/)

---

## 🎯 Future Enhancements

Potential PWA features to add:

- [ ] **Push Notifications** - Notify users of new services/announcements
- [ ] **Background Sync** - Queue form submissions when offline
- [ ] **Periodic Background Sync** - Update data in background
- [ ] **Share Target API** - Share content to the app
- [ ] **Shortcuts** - Quick actions from app icon
- [ ] **Install Prompt** - Custom install UI
- [ ] **Update Notification** - Alert users of new versions

---

**Last Updated:** January 2026  
**Version:** 1.0  
**Maintainer:** BPS Kabupaten Bungo Development Team
