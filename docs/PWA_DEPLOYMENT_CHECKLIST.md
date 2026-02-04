# 🚀 PWA Deployment Checklist

Use this checklist before and after deploying your PWA to production.

---

## ✅ Pre-Deployment Checklist

### 1. **Files & Assets**

- [x] PWA icons created (`public/icons/pwa-192.png`, `pwa-512.png`)
- [x] Offline page created (`public/offline.html`)
- [x] Vite config updated (`vite.config.ts`)
- [x] Meta tags added (`index.html`)
- [x] Documentation created (all guides)

### 2. **Configuration**

- [x] Service worker type: `autoUpdate`
- [x] Manifest name: "Portal Pelayanan Statistik Terpadu"
- [x] Manifest short_name: "PST Bungo"
- [x] Theme color: `#0b3a75`
- [x] Background color: `#0b3a75`
- [x] Display mode: `standalone`
- [x] Icons purpose: `any maskable`

### 3. **Build Test**

- [x] Run `npm run build` successfully
- [x] Verify `dist/sw.js` generated
- [x] Verify `dist/manifest.webmanifest` generated
- [x] Verify `dist/workbox-*.js` generated
- [x] Verify icons copied to `dist/icons/`
- [x] Verify offline.html copied to `dist/`

### 4. **Environment Variables**

- [ ] `VITE_SUPABASE_URL` set in Netlify
- [ ] `VITE_SUPABASE_ANON_KEY` set in Netlify
- [ ] All other required env vars configured

---

## 🌐 Deployment Steps

### 1. **Build for Production**

```bash
npm run build
```

**Expected output:**

- ✅ `dist/sw.js` - Service worker
- ✅ `dist/manifest.webmanifest` - Web app manifest
- ✅ `dist/workbox-*.js` - Workbox runtime
- ✅ `dist/registerSW.js` - SW registration
- ✅ `dist/icons/` - PWA icons
- ✅ `dist/offline.html` - Offline page

### 2. **Deploy to Netlify**

**Option A: Using Netlify CLI**

```bash
netlify deploy --prod
```

**Option B: Using Deploy Script**

```powershell
.\deploy.ps1
```

**Option C: Git Push (if auto-deploy enabled)**

```bash
git add .
git commit -m "PWA implementation complete"
git push origin main
```

### 3. **Wait for Deployment**

- Monitor deployment in Netlify dashboard
- Wait for "Published" status
- Note the deployment URL

---

## 🔍 Post-Deployment Verification

### 1. **Basic Checks**

- [ ] Website loads successfully
- [ ] No console errors
- [ ] All pages accessible
- [ ] Images and assets load correctly

### 2. **PWA Checks**

#### Chrome DevTools (F12)

**Application → Manifest**

- [ ] Manifest loads without errors
- [ ] Name: "Portal Pelayanan Statistik Terpadu"
- [ ] Short name: "PST Bungo"
- [ ] Icons: 192px and 512px visible
- [ ] Theme color: #0b3a75
- [ ] Display: standalone

**Application → Service Workers**

- [ ] Service worker registered
- [ ] Status: "activated and is running"
- [ ] Scope: "/" or your domain
- [ ] No errors in console

**Application → Storage → Cache Storage**

- [ ] Workbox cache created
- [ ] Assets cached (JS, CSS, images)
- [ ] Google Fonts cached

**Network Tab**

- [ ] Manifest request: 200 OK
- [ ] Service worker request: 200 OK
- [ ] Icons request: 200 OK

### 3. **Lighthouse Audit**

Run Lighthouse in Chrome DevTools:

```
DevTools → Lighthouse → Generate Report
```

**Target Scores:**

- [ ] PWA: 90+ ✅
- [ ] Performance: 85+ ✅
- [ ] Accessibility: 90+ ✅
- [ ] Best Practices: 90+ ✅
- [ ] SEO: 90+ ✅

**PWA Specific Checks:**

- [ ] ✅ Installable
- [ ] ✅ Provides a valid web app manifest
- [ ] ✅ Has a service worker
- [ ] ✅ Works offline
- [ ] ✅ Configured for a custom splash screen
- [ ] ✅ Sets a theme color

### 4. **Installation Testing**

#### Android (Chrome)

- [ ] Open site in Chrome on Android
- [ ] Install prompt appears automatically
- [ ] Tap "Add to Home Screen"
- [ ] App icon appears on home screen
- [ ] Open app → launches in standalone mode
- [ ] No browser UI visible
- [ ] Status bar matches theme color

#### iOS (Safari)

- [ ] Open site in Safari on iPhone
- [ ] Tap Share button
- [ ] "Add to Home Screen" option visible
- [ ] Tap "Add to Home Screen"
- [ ] App icon appears on home screen
- [ ] Open app → launches without Safari UI
- [ ] Status bar styled correctly

#### Desktop (Chrome/Edge)

- [ ] Open site in Chrome or Edge
- [ ] Install icon (⊕) visible in address bar
- [ ] Click install icon
- [ ] Install dialog appears
- [ ] Click "Install"
- [ ] App opens in separate window
- [ ] App icon in Start menu/Applications

### 5. **Offline Testing**

**Test Scenario 1: Offline Mode**

- [ ] Install the app
- [ ] Open DevTools → Network → Offline
- [ ] Navigate to different pages
- [ ] Offline page displays when network fails
- [ ] Offline page shows correct branding
- [ ] Re-enable network → auto-reload works

**Test Scenario 2: Cached Assets**

- [ ] Open app with network
- [ ] Open DevTools → Network → Slow 3G
- [ ] Navigate to pages
- [ ] Pages load from cache (fast)
- [ ] Images load from cache

### 6. **Update Testing**

**Test Auto-Update:**

- [ ] Make a small change to the app
- [ ] Build and deploy new version
- [ ] Open installed app (old version)
- [ ] Close app completely
- [ ] Reopen app
- [ ] New version loads automatically
- [ ] No manual update required

---

## 📱 Device Testing Matrix

Test on real devices for best results:

| Device Type   | Browser | Install | Offline | Update | Status |
| ------------- | ------- | ------- | ------- | ------ | ------ |
| Android Phone | Chrome  | [ ]     | [ ]     | [ ]    |        |
| Android Phone | Edge    | [ ]     | [ ]     | [ ]    |        |
| iPhone        | Safari  | [ ]     | [ ]     | [ ]    |        |
| iPad          | Safari  | [ ]     | [ ]     | [ ]    |        |
| Windows PC    | Chrome  | [ ]     | [ ]     | [ ]    |        |
| Windows PC    | Edge    | [ ]     | [ ]     | [ ]    |        |
| Mac           | Chrome  | [ ]     | [ ]     | [ ]    |        |
| Mac           | Safari  | [ ]     | [ ]     | [ ]    |        |

---

## 🐛 Troubleshooting

### Issue: Install prompt doesn't appear

**Checks:**

- [ ] Site is served over HTTPS
- [ ] Manifest is valid (check DevTools)
- [ ] Icons are loading (check Network tab)
- [ ] Service worker is registered
- [ ] Not in incognito/private mode

**Fix:**

```bash
# Clear browser cache
# Hard refresh: Ctrl+Shift+R
# Check console for errors
```

### Issue: Service worker not registering

**Checks:**

- [ ] `sw.js` exists in `dist/`
- [ ] No console errors
- [ ] HTTPS enabled
- [ ] Browser supports service workers

**Fix:**

```bash
# Rebuild
npm run build

# Check DevTools → Application → Service Workers
# Look for registration errors
```

### Issue: Icons not displaying

**Checks:**

- [ ] Icons exist in `dist/icons/`
- [ ] Correct file names: `pwa-192.png`, `pwa-512.png`
- [ ] Correct sizes: 192×192, 512×512
- [ ] PNG format

**Fix:**

```bash
# Verify icons
ls dist/icons/

# Should show both PNG files
```

### Issue: Offline page not showing

**Checks:**

- [ ] `offline.html` exists in `dist/`
- [ ] `navigateFallback` set in vite.config.ts
- [ ] Service worker is active

**Fix:**

```bash
# Check workbox config in vite.config.ts
# Verify navigateFallback: "/offline.html"
```

### Issue: App not updating

**Checks:**

- [ ] New version deployed successfully
- [ ] Service worker update strategy is "autoUpdate"
- [ ] User closed and reopened app

**Fix:**

```bash
# Unregister old service worker in DevTools
# Clear cache
# Hard refresh
```

---

## 📊 Success Metrics

After deployment, monitor these metrics:

### Installation Metrics

- [ ] Number of PWA installs
- [ ] Install conversion rate
- [ ] Platform breakdown (Android/iOS/Desktop)

### Usage Metrics

- [ ] PWA vs browser usage
- [ ] Session duration (PWA vs web)
- [ ] Offline usage frequency

### Performance Metrics

- [ ] Lighthouse PWA score: 90+
- [ ] Time to interactive: < 3s
- [ ] First contentful paint: < 1.5s

### Technical Metrics

- [ ] Service worker errors: 0
- [ ] Cache hit rate: > 80%
- [ ] Update success rate: > 95%

---

## 📝 Documentation Checklist

- [x] User installation guide created (Indonesian)
- [x] Technical documentation created
- [x] Quick start guide created
- [x] README updated with PWA info
- [ ] Share guides with users
- [ ] Train support team on PWA features

---

## 🎯 Final Verification

Before marking as complete:

- [ ] All pre-deployment checks passed
- [ ] Build successful with no errors
- [ ] Deployed to production
- [ ] All post-deployment checks passed
- [ ] Lighthouse PWA score 90+
- [ ] Tested on at least 2 real devices
- [ ] Installation works on Android
- [ ] Installation works on iOS
- [ ] Installation works on Desktop
- [ ] Offline mode works correctly
- [ ] Auto-update works correctly
- [ ] Documentation shared with team
- [ ] Users notified about PWA availability

---

## ✅ Sign-Off

**Deployment Date:** ******\_\_\_******

**Deployed By:** ******\_\_\_******

**Lighthouse PWA Score:** ******\_\_\_******

**Devices Tested:**

- [ ] Android: ******\_\_\_******
- [ ] iOS: ******\_\_\_******
- [ ] Desktop: ******\_\_\_******

**Issues Found:** ******\_\_\_******

**Status:**

- [ ] ✅ Ready for Production
- [ ] ⚠️ Needs Fixes
- [ ] ❌ Not Ready

---

**Notes:**

---

---

---

---

**Last Updated:** January 8, 2026  
**Version:** 1.0.0
