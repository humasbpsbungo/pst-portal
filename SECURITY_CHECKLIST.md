# Security Checklist for PST Portal Deployment

## ✅ Pre-Deployment Security Verification

### 1. Environment Variables

- [ ] `.env` file is in `.gitignore` ✓
- [ ] No hardcoded API keys in source code ✓
- [ ] All sensitive keys use proper prefixes:
  - `VITE_*` for client-side safe variables ✓
  - No `VITE_` prefix for server-side secrets ✓

### 2. API Key Protection

- [ ] BPS API Key is server-side only (no `VITE_` prefix) ✓
- [ ] BPS API accessed via Netlify Function proxy ✓
- [ ] Supabase Anon Key is safe to expose (RLS enabled) ✓
- [ ] No service role keys in client code ✓

### 3. Git Repository

- [ ] `.env` is not committed to git ✓
- [ ] `.env.example` exists with placeholder values ✓
- [ ] `.gitignore` includes `.env*` patterns ✓
- [ ] No credentials in git history ✓

### 4. Netlify Configuration

- [ ] `netlify.toml` configured correctly ✓
- [ ] Functions directory set to `netlify/functions` ✓
- [ ] Security headers configured ✓
- [ ] API proxy redirects configured ✓

### 5. Source Code Review

- [ ] No hardcoded URLs with credentials ✓
- [ ] All API calls use environment variables ✓
- [ ] Serverless functions validate inputs ✓
- [ ] Error messages don't leak sensitive info ✓

---

## 🔒 Post-Deployment Security Verification

### 1. Browser DevTools Check

- [ ] Open DevTools → Network tab
- [ ] Check all API requests
- [ ] Verify no API keys in request headers
- [ ] Verify no API keys in request URLs
- [ ] Check response bodies for leaked credentials

### 2. Source Code Inspection

- [ ] Right-click → View Page Source
- [ ] Search for "API" or "KEY"
- [ ] Verify no credentials in HTML
- [ ] Check inline scripts for hardcoded values

### 3. JavaScript Bundle Inspection

- [ ] Open DevTools → Sources tab
- [ ] Inspect bundled JavaScript files
- [ ] Search for API key patterns
- [ ] Verify environment variables are properly replaced

### 4. Netlify Function Testing

- [ ] Test BPS API proxy: `/.netlify/functions/bps-api?endpoint=...`
- [ ] Verify function doesn't expose API key
- [ ] Check function logs for sensitive data
- [ ] Test error handling (invalid requests)

### 5. Environment Variables

- [ ] Verify all required env vars are set in Netlify
- [ ] Test that app works without local `.env`
- [ ] Confirm build uses Netlify env vars
- [ ] Check env vars are not visible in build logs

---

## 🛡️ Security Best Practices

### Supabase Security

- ✅ Row Level Security (RLS) enabled on all tables
- ✅ Anon key has limited permissions
- ✅ Service role key NEVER used in client
- ✅ Auth policies properly configured

### API Security

- ✅ BPS API key stored server-side only
- ✅ Serverless function validates requests
- ✅ CORS properly configured
- ✅ Rate limiting considered

### Build Security

- ✅ Dependencies regularly updated
- ✅ No dev dependencies in production
- ✅ Source maps disabled in production
- ✅ Minification enabled

---

## 🚨 Red Flags to Watch For

### ❌ NEVER DO THIS

```javascript
// DON'T: Hardcode API keys
const API_KEY = "abc123xyz";

// DON'T: Use VITE_ prefix for secrets
const SECRET = import.meta.env.VITE_SECRET_KEY;

// DON'T: Expose service role key
const supabase = createClient(url, serviceRoleKey);

// DON'T: Log sensitive data
console.log("API Key:", apiKey);
```

### ✅ DO THIS INSTEAD

```javascript
// DO: Use environment variables
const API_KEY = process.env.API_KEY; // Server-side

// DO: Use proper prefixes
const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL; // Client-side

// DO: Use anon key with RLS
const supabase = createClient(url, anonKey);

// DO: Log safely
console.log("API request successful");
```

---

## 📋 Deployment Checklist

### Before Deploying

1. [ ] Run security audit: `npm audit`
2. [ ] Test build locally: `npm run build`
3. [ ] Verify `.env` is not committed
4. [ ] Review `netlify.toml` configuration
5. [ ] Check all environment variables are documented

### During Deployment

1. [ ] Set all environment variables in Netlify
2. [ ] Deploy to staging first (if available)
3. [ ] Monitor build logs for warnings
4. [ ] Check for exposed secrets in logs

### After Deployment

1. [ ] Run post-deployment security checks (above)
2. [ ] Test all API integrations
3. [ ] Verify authentication works
4. [ ] Check error handling
5. [ ] Monitor for security alerts

---

## 🔍 Security Testing Commands

### Check for Hardcoded Secrets

```bash
# Search for potential API keys in code
grep -r "API_KEY" src/
grep -r "SECRET" src/
grep -r "PASSWORD" src/

# Check git history for secrets
git log -p | grep -i "api.key\|password\|secret"
```

### Verify Environment Variables

```bash
# List Netlify environment variables
netlify env:list

# Check specific variable
netlify env:get VITE_SUPABASE_URL
```

### Test Build

```bash
# Clean build
rm -rf dist node_modules
npm install
npm run build

# Check bundle size
ls -lh dist/assets/
```

---

## 📞 Incident Response

### If API Key is Exposed

1. **Immediately** rotate the exposed key
2. Update Netlify environment variables
3. Redeploy the application
4. Review git history and remove exposed keys
5. Monitor for unauthorized usage

### If Credentials are Committed

1. Remove from git history: `git filter-branch` or BFG Repo-Cleaner
2. Rotate all exposed credentials
3. Force push cleaned history (if safe)
4. Notify team members to re-clone repository

---

## 📚 Resources

- [Netlify Environment Variables](https://docs.netlify.com/environment-variables/overview/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/platform/security)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [Git Secrets Detection](https://github.com/awslabs/git-secrets)

---

**Last Updated**: 2026-01-07  
**Status**: ✅ All security checks passed
