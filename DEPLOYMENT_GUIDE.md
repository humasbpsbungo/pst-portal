# Netlify Deployment Guide for PST Portal

## Security Overview

This application is configured to **securely** deploy to Netlify with **NO credentials or API keys exposed publicly**:

### ✅ Secure Configuration

1. **Environment Variables**: All sensitive keys are stored as Netlify environment variables (not in code)
2. **BPS API Key**: Protected via serverless function (`netlify/functions/bps-api.ts`)
3. **Supabase Keys**: Public anon key is safe to expose (protected by RLS), but stored as env var
4. **.gitignore**: Ensures `.env` files are never committed to git
5. **Build-time Injection**: Vite injects `VITE_*` variables at build time (client-side safe)

### 🔒 What's Protected

- `BPS_API_KEY` - Server-side only, never exposed to client
- `VITE_SUPABASE_URL` - Safe to expose (public endpoint)
- `VITE_SUPABASE_ANON_KEY` - Safe to expose (protected by Row Level Security)

---

## Prerequisites

1. **Netlify Account**: Sign up at https://netlify.com
2. **Netlify CLI**: Already installed (detected in package.json)
3. **Environment Variables**: You need the following values:
   - Supabase URL
   - Supabase Anon Key
   - BPS API Key

---

## Deployment Steps

### Step 1: Login to Netlify CLI

```bash
netlify login
```

This will open a browser window for authentication.

### Step 2: Link or Create Site

**Option A: Link to existing site**

```bash
netlify link
```

**Option B: Create new site**

```bash
netlify init
```

### Step 3: Set Environment Variables

You **MUST** set these environment variables in Netlify (not in code):

```bash
# Set Supabase URL
netlify env:set VITE_SUPABASE_URL "https://YOUR_PROJECT.supabase.co"

# Set Supabase Anon Key
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key-here"

# Set BPS API Key (server-side only, no VITE_ prefix)
netlify env:set BPS_API_KEY "your-bps-api-key-here"
```

**Alternative**: Set via Netlify Dashboard

1. Go to your site in Netlify Dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Add the three variables above

### Step 4: Build and Deploy

```bash
# Build locally to test
npm run build

# Deploy to production
netlify deploy --prod
```

Or use the automated build:

```bash
# Let Netlify build and deploy
netlify deploy --prod --build
```

---

## Continuous Deployment (Recommended)

### Connect to Git Repository

1. Push your code to GitHub/GitLab/Bitbucket
2. In Netlify Dashboard:

   - Go to **Site settings** → **Build & deploy**
   - Click **Link repository**
   - Select your repository
   - Configure build settings:
     - **Build command**: `npm run build`
     - **Publish directory**: `dist`
     - **Functions directory**: `netlify/functions`

3. Set environment variables in Netlify Dashboard (as described in Step 3)

4. Every push to your main branch will automatically deploy!

---

## Verification Checklist

After deployment, verify:

- [ ] Site loads correctly
- [ ] Supabase connection works (check login/data loading)
- [ ] BPS API proxy works (check home page BPS data)
- [ ] No API keys visible in browser DevTools → Network tab
- [ ] No API keys in page source (View Source)
- [ ] Netlify Functions are working (`/.netlify/functions/bps-api`)

---

## Security Best Practices

### ✅ DO

- Store all API keys as Netlify environment variables
- Use serverless functions for sensitive API calls
- Keep `.env` in `.gitignore`
- Use Row Level Security (RLS) in Supabase
- Regularly rotate API keys

### ❌ DON'T

- Commit `.env` files to git
- Hardcode API keys in source code
- Use `VITE_` prefix for server-side secrets
- Expose admin/service role keys to client

---

## Troubleshooting

### Build Fails

```bash
# Check build logs
netlify logs

# Test build locally
npm run build
```

### Environment Variables Not Working

```bash
# List all environment variables
netlify env:list

# Check if variables are set correctly
netlify env:get VITE_SUPABASE_URL
```

### Functions Not Working

- Ensure `netlify.toml` is configured correctly
- Check function logs in Netlify Dashboard
- Test locally with: `netlify dev`

---

## Local Development with Netlify Dev

To test the full Netlify environment locally:

```bash
# Create .env file (DO NOT COMMIT)
cp .env.example .env

# Edit .env with your actual keys
# Then run:
netlify dev
```

This simulates the Netlify environment including Functions.

---

## Project Structure

```
pst-portal/
├── netlify/
│   └── functions/
│       └── bps-api.ts          # Serverless function (protects BPS_API_KEY)
├── src/
│   ├── lib/
│   │   └── supabase.ts         # Uses VITE_SUPABASE_* vars
│   └── ...
├── .env.example                # Template (safe to commit)
├── .env                        # Actual keys (NEVER commit)
├── .gitignore                  # Blocks .env from git
├── netlify.toml                # Netlify configuration
└── package.json
```

---

## Support

- **Netlify Docs**: https://docs.netlify.com
- **Supabase Docs**: https://supabase.com/docs
- **BPS API Docs**: https://webapi.bps.go.id/documentation

---

**Last Updated**: 2026-01-07
