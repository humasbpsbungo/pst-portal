import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Settings, Ticket, Clock, CheckCircle, ChevronRight, LayoutDashboard, Users } from "lucide-react";
import { fetchCurrentUserRole } from "../../lib/api";
import AdminShell from "../../components/admin/AdminShell";

export default function Dashboard() {
  const [role, setRole] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetchCurrentUserRole();
        setRole(r);
      } catch (e: any) {
        setErr(e?.message ?? "Gagal memuat role user.");
      }
    })();
  }, []);

  const stats = [
    { label: 'Tiket hari ini', value: '—', icon: Ticket, color: 'text-blue-600' },
    { label: 'Butuh info', value: '—', icon: Clock, color: 'text-amber-600' },
    { label: 'Selesai', value: '—', icon: CheckCircle, color: 'text-emerald-600' },
  ];

  return (
    <AdminShell title="Admin Dashboard">
      <div className="p-6">
        {err && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 text-sm text-red-600 border border-red-100 italic">
            {err}
          </div>
        )}

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Status: Online</h2>
          </div>
          <p className="text-slate-600 font-medium">Selamat datang kembali. Anda masuk sebagai <span className="text-slate-900 font-bold capitalize">{role || '...'}</span>.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((s, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:shadow-xl hover:bg-white transition-all group">
              <div className="flex items-center justify-between mb-2">
                <s.icon className={`w-5 h-5 ${s.color}`} />
                <span className="text-2xl font-black text-slate-800 group-hover:scale-110 transition-transform">{s.value}</span>
              </div>
              <div className="text-sm font-bold text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Shortcuts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link 
            to="/admin/cms" 
            className="flex items-center justify-between p-6 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-100 hover:shadow-2xl hover:-translate-y-1 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Content Management</h3>
                <p className="text-white/80 text-sm">Kelola kategori, layanan, dan pengumuman.</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-white/50" />
          </Link>

          <Link 
            to="/admin/tickets" 
            className="flex items-center justify-between p-6 bg-slate-800 text-white rounded-2xl shadow-lg shadow-slate-100 hover:shadow-2xl hover:-translate-y-1 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/10 rounded-xl">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Ticket Management</h3>
                <p className="text-white/60 text-sm">Cetak antrean & tindak lanjut layanan.</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-white/30" />
          </Link>

          <Link 
            to="/admin/petugas" 
            className="flex items-center justify-between p-6 bg-gradient-to-br from-violet-600 to-purple-700 text-white rounded-2xl shadow-lg shadow-violet-100 hover:shadow-2xl hover:-translate-y-1 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Kelola Petugas</h3>
                <p className="text-white/80 text-sm">Manajemen akun petugas & admin.</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-white/50" />
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
