import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface StrategicIndicator {
  label: string;
  value: string;
  unit: string;
  trend?: 'up' | 'down' | 'neutral'; // Optional for future use
}

export function useStrategicIndicators() {
  const [data, setData] = useState<StrategicIndicator[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchIndicators() {
      try {
        const { data: dbData, error: dbError } = await supabase
            .from('pst_strategic_indicators')
            .select('*')
            .order('id');
        
        if (dbError) throw dbError;

        if (dbData && dbData.length > 0) {
             const standardized = dbData.map((item: any) => ({
                 label: item.label,
                 value: item.value,
                 unit: item.unit
             }));
             setData(standardized);
        } else {
             // If DB is empty, trigger the scraper (optional) or just fallback
             console.log("No data in DB, using fallback");
             throw new Error("No data in DB");
        }
      } catch (err: any) {
        console.error('Error fetching indicators:', err);
        setError(err.message);
        // Fallback data in case of failure (so the UI doesn't look broken)
        setData([
            { label: "Jumlah Penduduk", value: "386.36", unit: "Ribu" },
            { label: "Pertumbuhan Ekonomi", value: "4.54", unit: "%" },
            { label: "Tingkat Kemiskinan", value: "5.37", unit: "%" },
            { label: "Tingkat Pengangguran", value: "4.19", unit: "%" },
            { label: "IPM", value: "71.74", unit: "" },
            { label: "Inflasi", value: "2.61", unit: "%" },
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchIndicators();
  }, []);

  return { data, loading, error };
}
