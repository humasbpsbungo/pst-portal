import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export default function DevDbTest() {
  const urlHost = useMemo(() => {
    try {
      const u = new URL(import.meta.env.VITE_SUPABASE_URL);
      return u.hostname;
    } catch {
      return "(invalid VITE_SUPABASE_URL)";
    }
  }, []);

  const [out, setOut] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data, error, status } = await supabase.from("pst_service_categories").select("*").limit(5);

      setOut({
        supabaseHost: urlHost,
        status,
        data,
        error: error ? { message: error.message, details: (error as any).details, hint: (error as any).hint, code: (error as any).code } : null
      });
    })();
  }, [urlHost]);

  return (
    <div className="p-4">
      <h1 className="text-lg font-bold">DB Test</h1>
      <p className="mt-1 text-sm text-slate-600">
        Supabase host: <span className="font-mono">{urlHost}</span>
      </p>
      <pre className="mt-3 rounded-xl bg-white p-3 text-xs overflow-auto border">
        {JSON.stringify(out, null, 2)}
      </pre>
    </div>
  );
}
