import { useEffect, useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import { bpsApi, PublicationData } from '../lib/bpsApi';
import BpsContentCard from './BpsContentCard';

interface BpsPublicationsSectionProps {
  domain: string;
  limit?: number;
}

export default function BpsPublicationsSection({ domain, limit = 3 }: BpsPublicationsSectionProps) {
  const [publications, setPublications] = useState<PublicationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPublications() {
      try {
        setLoading(true);
        setError(null);
        
        const response = await bpsApi.getPublications(domain, 'ind', undefined, 1);
        
        if (response.status === 'OK' && response.data) {
          const [, data] = response.data;
          setPublications(data.slice(0, limit));
        } else {
          setError('Gagal memuat publikasi');
        }
      } catch (err) {
        console.error('Error fetching publications:', err);
        setError('Gagal memuat publikasi');
      } finally {
        setLoading(false);
      }
    }

    fetchPublications();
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

  if (publications.length === 0) {
    return (
      <div className="mx-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 border border-slate-100">
        Belum ada publikasi tersedia
      </div>
    );
  }

  return (
    <div>
      <div className="mx-4 space-y-3">
        {publications.map((pub) => (
          <BpsContentCard
            key={pub.pub_id}
            title={pub.title}
            date={pub.rl_date}
            pdfUrl={pub.pdf}
          />
        ))}
      </div>
      

    </div>
  );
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
