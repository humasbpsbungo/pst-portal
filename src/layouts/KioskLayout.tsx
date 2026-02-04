import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";

export default function KioskLayout() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
  };

  return (
    <div className={`${isDark ? 'dark' : ''} font-sans`}>
      <div className="min-h-screen bg-[#f6f6f8] dark:bg-[#101622] text-[#111318] dark:text-white flex flex-col overflow-x-hidden">
        {/* Header */}
        <header className="sticky top-0 z-50 w-full bg-white/90 dark:bg-[#1a202c]/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 text-gray-600 dark:text-gray-300">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">calendar_today</span>
                <span className="text-sm font-semibold tracking-wide">{formatDate(currentTime)}</span>
              </div>
              <span className="hidden sm:block w-px h-4 bg-gray-300 dark:bg-gray-600"></span>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">schedule</span>
                <span className="text-sm font-semibold tracking-wide">{formatTime(currentTime)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-all active:scale-95">
                <span className="material-symbols-outlined text-[20px] sm:text-[22px]">help</span>
                <span className="hidden sm:inline text-sm font-medium">Bantuan</span>
              </button>
              <button className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-all active:scale-95">
                <span className="material-symbols-outlined text-[20px] sm:text-[22px]">translate</span>
                <span className="hidden sm:inline text-sm font-medium">ID</span>
              </button>
              <button 
                onClick={() => setIsDark(!isDark)}
                className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px] sm:text-[22px]">
                  {isDark ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow flex flex-col items-center justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8 relative z-0">
          {/* Background Pattern */}
          <div 
            className="absolute inset-0 -z-10 opacity-40 dark:opacity-10 pointer-events-none" 
            style={{
              backgroundImage: 'radial-gradient(#135bec 0.5px, transparent 0.5px)',
              backgroundSize: '24px 24px'
            }}
          ></div>
          
          <Outlet />
        </main>
      </div>
    </div>
  );
}
