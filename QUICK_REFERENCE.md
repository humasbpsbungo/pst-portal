# 🚀 Quick Reference Card - Netlify Deployment

## ⚡ Fastest Way to Deploy

```powershell
# Run this single command for guided deployment:
.\deploy.ps1
```

---

## 🔑 Required Environment Variables

```powershell
netlify env:set VITE_SUPABASE_URL "https://YOUR_PROJECT.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key-here"
netlify env:set BPS_API_KEY "your-bps-api-key-here"
```

---

## 📋 Manual Deployment (5 Steps)

```powershell
# 1. Login
netlify login

# 2. Initialize site
netlify init

# 3. Set environment variables (see above)

# 4. Build
npm run build

# 5. Deploy
netlify deploy --prod --dir=dist
```

---

## 🔍 Quick Security Check

```
1. Open deployed site
2. F12 → Network tab
3. Reload page
4. Verify: NO API keys in requests ✓
```

---

## 📚 Documentation Files

| File                    | Purpose               |
| ----------------------- | --------------------- |
| `DEPLOY_README.md`      | Quick start guide     |
| `DEPLOYMENT_GUIDE.md`   | Detailed instructions |
| `DEPLOYMENT_SUMMARY.md` | Complete overview     |
| `SECURITY_CHECKLIST.md` | Security verification |
| `DEPLOYMENT_VISUAL.md`  | Visual diagrams       |
| `deploy.ps1`            | Interactive script    |

---

## 🆘 Common Issues

### Build Fails

```powershell
npm run build  # Test locally first
```

### Env Vars Not Working

```powershell
netlify env:list  # Check what's set
```

### Functions Not Working

```powershell
netlify dev  # Test locally
```

---

## ✅ Security Status

- ✅ No hardcoded API keys
- ✅ BPS API key server-side only
- ✅ .env in .gitignore
- ✅ Build successful
- ✅ Ready to deploy

---

## 🎯 Next Step

**Run this command to start deployment:**

```powershell
.\deploy.ps1
```

**Or read the full guide:**

```powershell
# Open in default text editor
notepad DEPLOY_README.md
```

---

**Need help? See `DEPLOYMENT_GUIDE.md` for detailed instructions.**
