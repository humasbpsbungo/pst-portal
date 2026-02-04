import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Clock, 
  Calendar, 
  Wifi, 
  WifiOff, 
  LogOut,
  Ticket,
  AlertCircle,
  CheckCircle2,
  Clock3,
  HelpCircle,
  XCircle,
  Inbox
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { fetchActiveNotices, fetchTodayTickets, formatTime, formatDate } from "../../lib/display";
import type { Ticket as TicketType, HomeNotice, TicketStatus } from "../../types";

const statusConfig: Record<TicketStatus, { label: string; icon: any; color: string }> = {
  received: { label: "Masuk", icon: Inbox, color: "bg-blue-500 text-white" },
  in_progress: { label: "Proses", icon: Clock3, color: "bg-amber-500 text-white" },
  need_info: { label: "Butuh Info", icon: HelpCircle, color: "bg-purple-500 text-white" },
  done: { label: "Selesai", icon: CheckCircle2, color: "bg-emerald-500 text-white" },
  rejected: { label: "Ditolak", icon: XCircle, color: "bg-rose-500 text-white" },
};

const channelLabels: Record<string, string> = {
  pwa: "Web",
  kiosk: "Kiosk",
  whatsapp: "WA",
  zoom: "Zoom",
  letter: "Surat",
  wbs: "WBS",
  sp4n: "SP4N",
};

export default function RoomDisplay() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(formatTime());
  const [currentDate, setCurrentDate] = useState(formatDate());
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notices, setNotices] = useState<HomeNotice[]>([]);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setIsAuthenticated(true);
        setLoading(false);
      } else {
        // Redirect to login
        navigate("/admin/login?redirect=/display/ruang");
      }
    };
    checkAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
      if (!session) {
        navigate("/admin/login?redirect=/display/ruang");
      }
    });

    return () => authListener.subscription.unsubscribe();
  }, [navigate]);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(formatTime());
      setCurrentDate(formatDate());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Fetch data
  const loadData = async () => {
    if (!isAuthenticated) return;
    try {
      const [noticesData, ticketsData] = await Promise.all([
        fetchActiveNotices(),
        fetchTodayTickets(12),
      ]);
      setNotices(noticesData);
      setTickets(ticketsData);
    } catch (err) {
      console.error("Error loading display data:", err);
    }
  };

  // Initial load and polling
  useEffect(() => {
    if (isAuthenticated) {
      loadData();
      const interval = setInterval(loadData, 20000); // Refresh every 20 seconds
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Rotate notices carousel
  useEffect(() => {
    if (notices.length > 1) {
      const interval = setInterval(() => {
        setCurrentNoticeIndex((prev) => (prev + 1) % notices.length);
      }, 8000); // Change every 8 seconds
      return () => clearInterval(interval);
    }
  }, [notices.length]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
        <div className="text-white text-2xl font-bold">Memuat Display...</div>
      </div>
    );
  }

  const currentNotice = notices[currentNoticeIndex];
  const runningText = notices.length > 0 
    ? notices.map(n => n.title || n.content).filter(Boolean).join(" • ") 
    : "Selamat datang. Silakan registrasi layanan offline di kiosk.";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white overflow-hidden">
      {/* Header Bar */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-black tracking-tight">
              Layanan Statistik Terpadu — BPS Kabupaten Bungo
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            {/* Status */}
            <div className="flex items-center gap-2 text-sm">
              {isOnline ? (
                <>
                  <Wifi className="w-4 h-4 text-green-300" />
                  <span className="text-green-200 font-semibold">Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-300" />
                  <span className="text-red-200 font-semibold">Offline</span>
                </>
              )}
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              <span className="font-bold text-lg">{currentDate}</span>
            </div>

            {/* Clock */}
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="font-black text-2xl tabular-nums">{currentTime}</span>
              <span className="text-sm font-semibold">WIB</span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors opacity-30 hover:opacity-100"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-5 gap-6 p-6 h-[calc(100vh-140px)]">
        {/* Left Column - Info Layanan (60%) */}
        <div className="col-span-3 flex flex-col gap-6">
          {/* Notice Card */}
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="w-8 h-8 text-blue-300" />
              <h2 className="text-3xl font-black">Info Layanan</h2>
            </div>

            {currentNotice ? (
              <div className="space-y-4 animate-fade-in">
                {currentNotice.title && (
                  <h3 className="text-4xl font-black leading-tight text-blue-100">
                    {currentNotice.title}
                  </h3>
                )}
                {currentNotice.content && (
                  <p className="text-2xl leading-relaxed text-white/90">
                    {currentNotice.content}
                  </p>
                )}
                {currentNotice.link_url && currentNotice.link_text && (
                  <a
                    href={currentNotice.link_url}
                    className="inline-block mt-4 px-6 py-3 bg-blue-500 hover:bg-blue-600 rounded-2xl font-bold text-lg transition-colors"
                  >
                    {currentNotice.link_text}
                  </a>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-white/40 text-xl">
                Tidak ada informasi saat ini
              </div>
            )}

            {/* Notice Indicators */}
            {notices.length > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {notices.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      idx === currentNoticeIndex
                        ? "w-8 bg-blue-400"
                        : "w-2 bg-white/30"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Running Text */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl px-6 py-4 shadow-xl overflow-hidden">
            <div className="marquee">
              <span className="text-xl font-bold whitespace-nowrap">
                {runningText}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column - Tickets (40%) */}
        <div className="col-span-2 flex flex-col gap-6">
          {/* Tickets Panel */}
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <Ticket className="w-7 h-7 text-emerald-300" />
              <h2 className="text-2xl font-black">Registrasi Hari Ini</h2>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {tickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-white/40">
                  <Inbox className="w-16 h-16 mb-3 opacity-20" />
                  <p className="text-lg font-semibold">Belum ada registrasi hari ini</p>
                </div>
              ) : (
                tickets.map((ticket) => {
                  const statusInfo = statusConfig[ticket.status];
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <div
                      key={ticket.id}
                      className="bg-white/5 hover:bg-white/10 rounded-2xl p-4 border border-white/10 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="font-mono font-black text-xl text-blue-300">
                          {ticket.ticket_no}
                        </div>
                        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${statusInfo.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusInfo.label}
                        </div>
                      </div>
                      
                      <div className="text-sm space-y-1">
                        <div className="font-semibold text-white/90 truncate">
                          {ticket.service}
                        </div>
                        <div className="flex items-center gap-2 text-white/60">
                          <span className="px-2 py-0.5 bg-white/10 rounded text-xs font-bold">
                            {channelLabels[ticket.channel] || ticket.channel}
                          </span>
                          <span className="text-xs">
                            {new Date(ticket.received_at).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Guide */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-3xl p-6 shadow-xl">
            <h3 className="text-xl font-black mb-3">Panduan Singkat</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-emerald-200">•</span>
                <span>Jam Layanan: Senin-Jumat, 08:00-16:00 WIB</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-200">•</span>
                <span>Simpan nomor tiket & token untuk tracking</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-200">•</span>
                <span>Konsultasi: WA 0812-xxxx-xxxx</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900/80 backdrop-blur-sm px-8 py-3 border-t border-white/10">
        <div className="flex items-center justify-between text-sm text-white/70">
          <div>
            📍 Jl. Sudirman No. 1, Muara Bungo, Jambi 37211
          </div>
          <div className="flex items-center gap-6">
            <span>📧 bps3708@bps.go.id</span>
            <span>📱 WA: 0812-xxxx-xxxx</span>
            <span className="text-blue-300 font-semibold">🌐 pst.bungokab.bps.go.id</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
