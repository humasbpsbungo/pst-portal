# 🚀 Deploying PST Portal to Netlify - Quick Start

## ✅ Security Status: VERIFIED

Your application is **secure and ready for deployment**. All sensitive credentials are properly protected:

- ✅ No API keys hardcoded in source code
- ✅ BPS API key protected via serverless function
- ✅ Environment variables properly configured
- ✅ `.env` file excluded from git
- ✅ Build completed successfully

---

## 📋 Prerequisites

Before deploying, ensure you have:

1. **Netlify Account** - Sign up at https://netlify.com (FREE)
2. **Environment Variables** - You need these values:
   - `VITE_SUPABASE_URL` - Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` - Your Supabase anon key
   - `BPS_API_KEY` - Your BPS Web API key

---

## 🎯 Deployment Options

### Option 1: Automated Script (Recommended)

Run the interactive deployment script:

```powershell
.\deploy.ps1
```

This script will:

- ✅ Check Netlify CLI installation
- ✅ Verify authentication
- ✅ Guide you through site creation/linking
- ✅ Help set environment variables
- ✅ Build and deploy your app

### Option 2: Manual Deployment

#### Step 1: Login to Netlify

```powershell
netlify login
```

#### Step 2: Initialize Site

**For new site:**

```powershell
netlify init
```

**For existing site:**

```powershell
netlify link
```

#### Step 3: Set Environment Variables

```powershell
netlify env:set VITE_SUPABASE_URL "https://YOUR_PROJECT.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key"
netlify env:set BPS_API_KEY "your-bps-api-key"
```

#### Step 4: Deploy

**Deploy to production:**

```powershell
netlify deploy --prod --dir=dist
```

**Deploy as draft (preview):**

```powershell
netlify deploy --dir=dist
```

### Option 3: Git-Based Continuous Deployment

1. **Push to GitHub/GitLab/Bitbucket**

   ```powershell
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Connect Repository in Netlify Dashboard**

   - Go to https://app.netlify.com
   - Click "Add new site" → "Import an existing project"
   - Select your Git provider and repository
   - Configure build settings:
     - **Build command**: `npm run build`
     - **Publish directory**: `dist`
     - **Functions directory**: `netlify/functions`

3. **Set Environment Variables**

   - In Netlify Dashboard: Site settings → Environment variables
   - Add all three required variables

4. **Deploy automatically** on every push to main branch!

---

## 🔒 Security Verification

After deployment, verify security:

### 1. Check Browser DevTools

```
1. Open your deployed site
2. Open DevTools (F12)
3. Go to Network tab
4. Reload page
5. Check requests - NO API keys should be visible
```

### 2. View Page Source

```
1. Right-click → View Page Source
2. Search for "API" or "KEY"
3. Verify no credentials are exposed
```

### 3. Test BPS API Proxy

```
Visit: https://your-site.netlify.app/.netlify/functions/bps-api?endpoint=list
Should return data WITHOUT exposing your API key
```

### 4. Run Security Checklist

See `SECURITY_CHECKLIST.md` for complete verification steps.

---

## 📊 What Gets Deployed

```
dist/                           # Built application
├── assets/                     # Minified JS/CSS
├── icons/                      # PWA icons
├── images/                     # Optimized images
├── index.html                  # Entry point
├── manifest.webmanifest        # PWA manifest
└── sw.js                       # Service worker

netlify/functions/              # Serverless functions
└── bps-api.ts                  # BPS API proxy (protects API key)
```

---

## 🎉 Post-Deployment

Once deployed, you'll get:

- 🌐 **Production URL**: `https://your-site.netlify.app`
- 📱 **PWA Support**: Installable on mobile devices
- ⚡ **CDN Distribution**: Fast global delivery
- 🔄 **Auto SSL**: Free HTTPS certificate
- 📊 **Analytics**: Built-in Netlify analytics

---

## 🔧 Troubleshooting

### Build Fails

```powershell
# Test build locally
npm run build

# Check for errors
npm run dev
```

### Environment Variables Not Working

```powershell
# List all env vars
netlify env:list

# Check specific var
netlify env:get VITE_SUPABASE_URL
```

### Functions Not Working

```powershell
# Test locally with Netlify Dev
netlify dev

# Check function logs in Netlify Dashboard
```

---

## 📚 Additional Resources

- **Deployment Guide**: See `DEPLOYMENT_GUIDE.md` for detailed instructions
- **Security Checklist**: See `SECURITY_CHECKLIST.md` for security verification
- **Netlify Docs**: https://docs.netlify.com
- **Supabase Docs**: https://supabase.com/docs

---

## 🆘 Need Help?

1. Check `DEPLOYMENT_GUIDE.md` for detailed instructions
2. Review `SECURITY_CHECKLIST.md` for security verification
3. Visit Netlify Support: https://answers.netlify.com
4. Check build logs in Netlify Dashboard

---

## ✨ Quick Commands Reference

```powershell
# Login
netlify login

# Create new site
netlify init

# Link existing site
netlify link

# Set environment variable
netlify env:set VAR_NAME "value"

# List environment variables
netlify env:list

# Build locally
npm run build

# Deploy to production
netlify deploy --prod --dir=dist

# Deploy as draft
netlify deploy --dir=dist

# Test locally with Netlify environment
netlify dev

# Check site status
netlify status

# Open site in browser
netlify open:site

# Open Netlify Dashboard
netlify open:admin
```

---

**Ready to deploy? Run `.\deploy.ps1` to get started! 🚀**
