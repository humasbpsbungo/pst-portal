import { useEffect, useState } from "react";
import { fetchHomeNotice } from "../../lib/api";
import type { HomeNotice } from "../../types";

export default function DisplayInfo() {
  const [notice, setNotice] = useState<HomeNotice | null>(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const n = await fetchHomeNotice();
        if (alive) setNotice(n);
      } catch {}
    }
    load();
    const t = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-10">
      <div className="w-full max-w-5xl">
        <div className="text-5xl font-extrabold">Portal Layanan Statistik Terpadu</div>
        <div className="mt-2 text-xl opacity-90">BPS Kabupaten Bungo</div>

        <div className="mt-10 rounded-3xl bg-white/10 p-8 border border-white/15">
          <div className="text-2xl font-bold">Info Layanan</div>
          <div className="mt-4 text-3xl font-extrabold">
            {notice?.content ?? "Selamat datang. Silakan gunakan kiosk untuk registrasi layanan offline."}
          </div>
        </div>

        <div className="mt-10 text-xl opacity-90">
          Jam layanan: Senin–Jumat (hari kerja), 08.00–16.00 WIB
        </div>
      </div>
    </div>
  );
}
