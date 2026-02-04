import { Sparkles } from "lucide-react";

export default function HeroHeader() {
  return (
    <div className="relative overflow-hidden rounded-b-[40px] bg-gradient-to-br from-[#0b3a75] via-[#1c67c7] to-[#3b82f6] px-6 pb-12 pt-10 text-white shadow-2xl">
      <div className="relative z-10 flex items-center gap-3">
        <img 
            src="/logo-bps.webp" 
            alt="BPS Bungo Logo" 
            className="w-10 h-10 object-contain drop-shadow-sm"
          />
        <div className="text-[10px] italic font-bold uppercase tracking-[0.2em] opacity-80">Badan Pusat Statistik <br /> Kabupaten Bungo</div>
      </div>

      <div className="relative z-10">
        <h5 className="mt-8 text-2xl font-black leading-[1.1] tracking-tight">
          Selamat Datang di
          <br />
          <span className="text-blue-200">Pelayanan Statistik Terpadu <br/>  BPS Kabupaten Bungo</span>
        </h5>

        <p className="mt-6 text-sm font-medium leading-relaxed opacity-90 max-w-[280px]">
          Akses layanan statistik dan informasi publik dalam satu genggaman.
        </p>
{/*         
        <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100 bg-white/10 w-fit px-4 py-2 rounded-full border border-white/5">
          <Sparkles className="w-3 h-3" />
          Mudah, Cepat & Akurat
        </div> */}
      </div>

      {/* Background Decorations */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
    </div>
  );
}
