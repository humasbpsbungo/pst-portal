import { useEffect, useState } from 'react';
import { ExternalLink, Loader2, Newspaper } from 'lucide-react';
import { bpsApi } from '../lib/bpsApi';

interface NewsData {
  news_id: number;
  title: string;
  rl_date: string;
  img?: string;
  content?: string;
}

interface BpsNewsSectionProps {
  domain: string;
  limit?: number;
}

export default function BpsNewsSection({ domain, limit = 3 }: BpsNewsSectionProps) {
  const [news, setNews] = useState<NewsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchNews() {
      try {
        setLoading(true);
        setError(null);
        
        const response = await bpsApi.getNews(domain, 'ind', undefined, 1);
        
        if (response.status === 'OK' && response.data) {
          const [, data] = response.data;
          setNews(data.slice(0, limit));
        } else {
          setError('Gagal memuat berita');
        }
      } catch (err) {
        console.error('Error fetching news:', err);
        setError('Gagal memuat berita');
      } finally {
        setLoading(false);
      }
    }

    fetchNews();
  }, [domain, limit]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-4 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-100">
        {error}
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="mx-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 border border-slate-100">
        Belum ada berita tersedia
      </div>
    );
  }

  return (
    <div>
      <div className="mx-4 space-y-3">
        {news.map((item) => (
          <NewsCard key={item.news_id} news={item} domain={domain} />
        ))}
      </div>
      

    </div>
  );
}

function NewsCard({ news, domain }: { news: NewsData; domain: string }) {
  const handleClick = () => {
    // Open news detail page on BPS website
    window.open(
      `https://${getDomainUrl(domain)}/news/${news.news_id}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      onClick={handleClick}
      className="group cursor-pointer rounded-xl bg-white p-4 shadow-soft border border-slate-100 hover:border-emerald-200 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100 group-hover:from-emerald-100 group-hover:to-emerald-200 transition-colors">
          <Newspaper className="h-6 w-6 text-emerald-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 group-hover:text-emerald-600 transition-colors">
            {news.title}
          </h3>
          <div className="mt-1.5 text-xs text-slate-500">
            {formatDate(news.rl_date)}
          </div>
        </div>
        <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
      </div>
    </div>
  );
}

function formatDate(dateString: string): string {
  try {
    // BPS date format is typically DD-MM-YYYY or YYYY-MM-DD
    const parts = dateString.includes('-') ? dateString.split('-') : [dateString];
    
    if (parts.length === 3) {
      // Check if it's DD-MM-YYYY or YYYY-MM-DD
      const isYearFirst = parts[0].length === 4;
      const day = isYearFirst ? parts[2] : parts[0];
      const month = parts[1];
      const year = isYearFirst ? parts[0] : parts[2];
      
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
      ];
      
      const monthIndex = parseInt(month) - 1;
      const monthName = monthNames[monthIndex] || month;
      
      return `${day} ${monthName} ${year}`;
    }
    
    return dateString;
  } catch (e) {
    return dateString;
  }
}

// Helper function to get domain URL from domain code
function getDomainUrl(domainCode: string): string {
  // Map domain codes to BPS URLs
  const domainMap: Record<string, string> = {
    '1500': 'jambi.bps.go.id',
    '1501': 'kerincikab.bps.go.id',
    '1502': 'meranginkab.bps.go.id',
    '1503': 'sarolangunkab.bps.go.id',
    '1504': 'batangharikab.bps.go.id',
    '1505': 'muarojambikab.bps.go.id',
    '1506': 'tanjabtimkab.bps.go.id',
    '1507': 'tanjabbarkab.bps.go.id',
    '1508': 'bungokab.bps.go.id',
    '1509': 'tebokab.bps.go.id',
    '1571': 'jambikota.bps.go.id',
    '1572': 'sungaipenuhmkota.bps.go.id',
  };

  return domainMap[domainCode] || 'www.bps.go.id';
}
