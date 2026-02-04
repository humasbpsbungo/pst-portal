# Quick Start: Using BPS API

## 🎯 What You Need to Do

### 1. Get Your BPS API Key

Visit https://webapi.bps.go.id/developer and register to get your API key.

### 2. Add to Local Environment

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Then edit `.env` and add your key:

```bash
BPS_API_KEY="your_actual_key_here"
```

### 3. Add to Netlify (For Deployment)

1. Go to Netlify Dashboard → Your Site → Site settings → Environment variables
2. Click "Add a variable"
3. Key: `BPS_API_KEY`
4. Value: Your actual API key
5. Save

### 4. Use in Your Code

```typescript
import { bpsApi } from "./lib/bpsApi";

// Example: Get press releases for Bungo (domain 1508)
const response = await bpsApi.getPressReleases("1508", "ind");
if (response.status === "OK" && response.data) {
  const [pagination, pressReleases] = response.data;
  console.log(pressReleases);
}
```

## 📖 Full Documentation

See [docs/BPS_API_SETUP.md](./docs/BPS_API_SETUP.md) for complete guide and examples.

## 🔐 Security

✅ API key is kept server-side in Netlify Functions  
✅ Never exposed to frontend users  
✅ Safe to deploy publicly

## 📁 Files Created

- `netlify/functions/bps-api.ts` - Serverless function (proxy)
- `src/lib/bpsApi.ts` - Type-safe API client
- `src/examples/bpsApiExamples.ts` - Usage examples
- `netlify.toml` - Netlify configuration
- `docs/BPS_API_SETUP.md` - Full documentation
