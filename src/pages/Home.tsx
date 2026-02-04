import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroHeader from "../components/HeroHeader";
import PrimaryServiceCard from "../components/PrimaryServiceCard";
import NoticeCard from "../components/NoticeCard";
import SectionTitle from "../components/SectionTitle";
import BpsPublicationsSection from "../components/BpsPublicationsSection";
import BpsNewsSection from "../components/BpsNewsSection";
import * as Icons from "lucide-react";
import { fetchHomeNotice } from "../lib/api";
import type { HomeNotice } from "../types";
import StrategicIndicatorsSection from "../components/StrategicIndicatorsSection";

export default function Home() {
  const nav = useNavigate();
  const [notice, setNotice] = useState<HomeNotice | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const n = await fetchHomeNotice();
        setNotice(n);
      } catch (e: any) {
        setErr(e?.message ?? "Gagal memuat info.");
      }
    })();
  }, []);

  return (
    <div>
      <HeroHeader />
      {notice && <NoticeCard notice={notice} />}
      {err && (
        <div className="mx-4 -mt-6 rounded-2xl bg-white p-4 text-sm text-red-600 shadow-soft border border-red-100">
          {err}
        </div>
      )}

      <div className="mt-6 px-4">
        <div className="grid grid-cols-4 gap-4">
          <PrimaryServiceCard
            title="Permintaan Data"
            icon={<Icons.FileText className="w-full h-full" strokeWidth={1.5} />}
            color="orange"
            onClick={() => nav("/form/pst_data_request")}
          />
          <PrimaryServiceCard
            title="Konsultasi"
            icon={<Icons.MessageCircle className="w-full h-full" strokeWidth={1.5} />}
            color="blue"
            onClick={() => nav("/form/pst_consultation")}
          />
          <PrimaryServiceCard
            title="Informasi"
            icon={<Icons.Info className="w-full h-full" strokeWidth={1.5} />}
            color="emerald"
            onClick={() => nav("/layanan?cat=info_public")}
          />
          <PrimaryServiceCard
            title="Pengaduan"
            icon={<Icons.Headphones className="w-full h-full" strokeWidth={1.5} />}
            color="purple"
            onClick={() => nav("/layanan?cat=complaint")}
          />
        </div>
      </div>

      <StrategicIndicatorsSection />

      <div className="mt-6">
        <SectionTitle 
          title="Publikasi Terbaru" 
          subtitle="LATEST PUBLICATIONS" 
          action={
            <a 
              href="https://bungokab.bps.go.id/id/publication" 
              target="_blank" 
              rel="noreferrer"
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Selengkapnya &rarr;
            </a>
          }
        />
        <div className="mt-3">
          <BpsPublicationsSection domain="1509" limit={3} />
        </div>
      </div>

      <div className="mt-6">
        <SectionTitle 
          title="Berita Terbaru" 
          subtitle="LATEST NEWS" 
          action={
            <a 
              href="https://bungokab.bps.go.id/id/news" 
              target="_blank" 
              rel="noreferrer"
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Selengkapnya &rarr;
            </a>
          }
        />
        <div className="mt-3">
          <BpsNewsSection domain="1509" limit={3} />
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}
