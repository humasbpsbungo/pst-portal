
import { useEffect, useState } from "react";
import { useStrategicIndicators } from "../lib/useStrategicIndicators";
import SectionTitle from "./SectionTitle";
import { TrendingUp, Users, Activity, BarChart3, Wallet, Percent } from "lucide-react";

export default function StrategicIndicatorsSection() {
  const { data, loading } = useStrategicIndicators();

  if (loading) return <div className="animate-pulse h-40 bg-gray-100 rounded-2xl mx-4 mt-6"></div>;
  if (!data || data.length === 0) return null;

  const getIcon = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("penduduk")) return <Users className="w-8 h-8 text-blue-600" />;
    if (l.includes("ekonomi")) return <TrendingUp className="w-8 h-8 text-green-600" />;
    if (l.includes("kemiskinan")) return <Wallet className="w-8 h-8 text-orange-600" />;
    if (l.includes("pengangguran")) return <Activity className="w-8 h-8 text-red-600" />;
    if (l.includes("ipm")) return <BarChart3 className="w-8 h-8 text-purple-600" />;
    if (l.includes("inflasi")) return <Percent className="w-8 h-8 text-indigo-600" />;
    return <Activity className="w-8 h-8 text-gray-600" />;
  };

  const getBgColor = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("penduduk")) return "bg-blue-50";
    if (l.includes("ekonomi")) return "bg-green-50";
    if (l.includes("kemiskinan")) return "bg-orange-50";
    if (l.includes("pengangguran")) return "bg-red-50";
    if (l.includes("ipm")) return "bg-purple-50";
    if (l.includes("inflasi")) return "bg-indigo-50";
    return "bg-gray-50";
  };

  return (
    <div className="mt-8">
      <SectionTitle 
        title="Indikator Strategis" 
        subtitle="STATISTIK SINGKAT KABUPATEN BUNGO" 
        action={
           <a 
             href="https://bedaro.bpsjambi.id/" 
             target="_blank" 
             rel="noreferrer"
             className="text-xs font-bold text-blue-600 hover:text-blue-700"
           >
             Selengkapnya &rarr;
           </a>
        }
      />

      <div className="mt-4 flex gap-4 overflow-x-auto px-4 pb-4 snap-x hide-scrollbar">
        {data.map((item, idx) => (
          <div key={idx} className="flex-none snap-start">
            <div className="flex flex-col items-center gap-3 w-[120px]">
              <div className={`h-16 w-16 rounded-[20px] flex items-center justify-center shadow-lg ${getBgColor(item.label)}`}>
                  {getIcon(item.label)}
              </div>
              <div className="text-center">
                 <div className="text-lg font-bold text-slate-700 leading-none">
                    {item.value}<span className="text-[10px] text-slate-500 ml-0.5">{item.unit === '%' ? '%' : ''}</span>
                 </div>
                 <div className="mt-1 text-[10px] font-semibold text-slate-400 leading-tight line-clamp-2 h-8 flex items-center justify-center">
                    {item.label}
                 </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

