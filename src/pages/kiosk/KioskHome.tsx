import { useNavigate } from "react-router-dom";

export default function KioskHome() {
  const nav = useNavigate();

  const ServiceCard = ({ 
    icon, 
    title, 
    description, 
    service 
  }: { 
    icon: string; 
    title: string; 
    description: string; 
    service: string;
  }) => (
    <div 
      onClick={() => nav(`/kiosk/registrasi/form?service=${encodeURIComponent(service)}`)}
      className="group relative flex flex-col p-8 bg-white dark:bg-[#1a202c] rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-[#135bec]/50 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#135bec]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div className="relative z-10 flex flex-col h-full items-center text-center gap-6">
        <div className="size-20 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-[#135bec] group-hover:scale-110 transition-transform duration-300">
          <span className="material-symbols-outlined text-[40px]">{icon}</span>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-[#135bec] transition-colors">
            {title}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
            {description}
          </p>
        </div>
        <div className="mt-auto pt-4">
          <span className="text-sm font-bold text-[#135bec] flex items-center gap-1 group-hover:gap-2 transition-all">
            Mulai <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-5xl flex flex-col gap-6 sm:gap-8">
      {/* Logo and Title Section - Horizontal Layout */}
      <div className="flex items-center justify-center gap-4 sm:gap-6 pb-2">
        <img 
          alt="Logo Badan Pusat Statistik" 
          className="h-16 sm:h-20 w-auto drop-shadow-sm flex-shrink-0" 
          src="/logo-bps.webp"
        />
        <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-wide leading-tight">
          Badan Pusat Statistik<br />Kabupaten Bungo
        </h1>
      </div>

      {/* Welcome Section */}
      <div className="text-center space-y-3">
        <span className="inline-block py-1.5 px-4 rounded-full bg-[#135bec]/10 text-[#135bec] text-sm font-bold tracking-wide uppercase">
          Selamat Datang
        </span>
        <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          Silakan Klik Layanan yang anda butuhkan.
        </p>
      </div>

      {/* Service Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        <ServiceCard
          icon="support_agent"
          title="Konsultasi Statistik"
          description="Konsultasi data, metodologi, dan panduan statistik langsung dengan ahli."
          service="pst_consultation"
        />
        <ServiceCard
          icon="library_books"
          title="Informasi Publik"
          description="Akses publikasi, tabel statis, berita resmi, dan data umum BPS."
          service="info_consultation"
        />
        <ServiceCard
          icon="apps"
          title="Lainnya"
          description="Layanan administrasi, pengaduan, perpustakaan, dan keperluan umum lainnya."
          service="offline_other"
        />
      </div>
    </div>
  );
}
