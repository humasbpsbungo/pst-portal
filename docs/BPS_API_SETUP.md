# BPS API Integration Setup Guide

This guide explains how to securely integrate the BPS (Badan Pusat Statistik) Web API into your Netlify-deployed application.

## 🔐 Security Architecture

The BPS API key is kept **secure on the server side** using Netlify Functions. Your frontend never exposes the API key to users.

```
Frontend (React) → Netlify Function → BPS API
                    (API key here)
```

## 📋 Setup Instructions

### 1. Get Your BPS API Key

1. Visit [BPS API Developer Portal](https://webapi.bps.go.id/developer)
2. Register for an account
3. Generate your API key

### 2. Configure Environment Variables

#### Local Development

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Add your BPS API key to `.env`:

   ```bash
   BPS_API_KEY="your_actual_api_key_here"
   ```

   **Important**: Do NOT add the `VITE_` prefix to `BPS_API_KEY` - it should remain server-side only.

#### Netlify Deployment

1. Go to your Netlify dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Add a new variable:
   - **Key**: `BPS_API_KEY`
   - **Value**: Your actual BPS API key
   - **Scopes**: Select all (Production, Deploy Previews, Branch deploys)

## 🚀 Usage in Your Code

### Basic Example

```typescript
import { bpsApi } from "./lib/bpsApi";

// Get all domains
const response = await bpsApi.getDomains("all");
if (response.status === "OK" && response.data) {
  const [pagination, domains] = response.data;
  console.log("Domains:", domains);
}
```

### React Component Example

```tsx
import { useEffect, useState } from "react";
import { bpsApi, PressReleaseData } from "./lib/bpsApi";

function PressReleasesList() {
  const [pressReleases, setPressReleases] = useState<PressReleaseData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Domain 1508 = Kabupaten Bungo
        const response = await bpsApi.getPressReleases("1508", "ind");
        if (response.status === "OK" && response.data) {
          const [, data] = response.data;
          setPressReleases(data);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {pressReleases.map((pr) => (
        <div key={pr.brs_id}>
          <h3>{pr.title}</h3>
          <p>{pr.rl_date}</p>
          <a href={pr.pdf} target="_blank" rel="noopener noreferrer">
            Download PDF
          </a>
        </div>
      ))}
    </div>
  );
}
```

## 📚 Available API Methods

The `bpsApi` client provides the following methods:

### Domain & Subject Data

- `getDomains(type, provId?)` - Get BPS domains (provinces, regencies)
- `getSubjects(domain, lang, subcat?, page?)` - Get statistical subjects
- `getSubjectCategories(domain, lang)` - Get subject categories

### Publications & News

- `getStaticTables(domain, lang, keyword?, page?)` - Get static data tables
- `getPressReleases(domain, lang, keyword?, page?)` - Get press releases
- `getPublications(domain, lang, keyword?, page?)` - Get publications
- `getNews(domain, lang, keyword?, page?)` - Get news articles

### Indicators

- `getStrategicIndicators(domain, lang)` - Get strategic indicators

## 🌐 Domain Codes

Common domain codes for Jambi province:

- `1500` - Provinsi Jambi
- `1501` - Kabupaten Kerinci
- `1502` - Kabupaten Merangin
- `1503` - Kabupaten Sarolangun
- `1504` - Kabupaten Batanghari
- `1505` - Kabupaten Muaro Jambi
- `1506` - Kabupaten Tanjung Jabung Timur
- `1507` - Kabupaten Tanjung Jabung Barat
- `1508` - **Kabupaten Bungo** ⭐
- `1509` - Kabupaten Tebo
- `1571` - Kota Jambi
- `1572` - Kota Sungai Penuh

## 🧪 Testing Locally

To test the Netlify Functions locally, you can use the Netlify CLI:

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Run dev server with functions
netlify dev
```

This will start your Vite dev server and the Netlify Functions at the same time.

## 📖 More Examples

Check `src/examples/bpsApiExamples.ts` for more usage examples.

## 🔗 Resources

- [BPS API Documentation](https://webapi.bps.go.id/documentation/)
- [BPS Developer Portal](https://webapi.bps.go.id/developer)
- [Netlify Functions Documentation](https://docs.netlify.com/functions/overview/)

## ⚠️ Important Notes

1. **Never commit your `.env` file** - It's already in `.gitignore`
2. **The API key should NOT have the `VITE_` prefix** - This keeps it server-side only
3. **Rate limiting** - Be mindful of BPS API rate limits
4. **Caching** - The Netlify function includes 1-hour cache headers to reduce API calls
5. **Error handling** - Always wrap API calls in try-catch blocks

## 🐛 Troubleshooting

### "API key not configured" error

- Make sure `BPS_API_KEY` is set in your `.env` file (local) or Netlify environment variables (production)
- Verify there are no typos in the variable name
- Restart your dev server after adding environment variables

### "Failed to fetch data from BPS API" error

- Check your internet connection
- Verify your API key is valid at the BPS developer portal
- Check the BPS API status

### Functions not working locally

- Install Netlify CLI: `npm install -g netlify-cli`
- Use `netlify dev` instead of `npm run dev` to test functions locally
