import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, ChevronRight, Inbox, Clock, HelpCircle, CheckCircle, XCircle } from "lucide-react";
import AdminShell from "../../components/admin/AdminShell";
import { listTickets } from "../../lib/tickets";
import type { Ticket, TicketStatus, IntakeChannel } from "../../types";
import { formatDate } from "../../lib/format";

const statusIcons: Record<string, any> = {
  received: Inbox,
  in_progress: Clock,
  need_info: HelpCircle,
  done: CheckCircle,
  rejected: XCircle,
};

const statusColors: Record<string, string> = {
  received: "bg-blue-100 text-blue-700",
  in_progress: "bg-amber-100 text-amber-700",
  need_info: "bg-purple-100 text-purple-700",
  done: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700",
};

export default function TicketsList() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<TicketStatus | "All">("All");
  const [channel, setChannel] = useState<IntakeChannel | "All">("All");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchTickets = async (reset = false) => {
    try {
      setLoading(true);
      const offset = reset ? 0 : page * 20;
      const { data, count } = await listTickets({
        status,
        channel,
        q,
        limit: 20,
        offset,
      });

      if (reset) {
        setTickets(data);
        setPage(1);
      } else {
        setTickets((prev) => [...prev, ...data]);
        setPage((prev) => prev + 1);
      }
      setHasMore(tickets.length + data.length < count);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets(true);
  }, [status, channel]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTickets(true);
  };

  return (
    <AdminShell title="Manajemen Tiket">
      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari No. Tiket, Subject, Nama..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </form>

          <div className="flex gap-2">
            <select
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
            >
              <option value="All">Semua Status</option>
              <option value="received">Masuk</option>
              <option value="in_progress">Diproses</option>
              <option value="need_info">Butuh Info</option>
              <option value="done">Selesai</option>
              <option value="rejected">Ditolak</option>
            </select>

            <select
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              value={channel}
              onChange={(e) => setChannel(e.target.value as any)}
            >
              <option value="All">Semua Channel</option>
              <option value="pwa">PWA/Web</option>
              <option value="kiosk">Kiosk</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="zoom">Zoom</option>
              <option value="letter">Surat</option>
            </select>
          </div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {tickets.length === 0 && !loading && (
            <div className="py-12 text-center text-slate-500">
              <Inbox className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Tidak ada tiket yang ditemukan.</p>
            </div>
          )}

          {tickets.map((t) => {
            const Icon = statusIcons[t.status] || HelpCircle;
            return (
              <Link
                key={t.id}
                to={`/admin/tickets/${t.id}`}
                className="group flex flex-col md:flex-row md:items-center gap-4 p-4 bg-white border border-slate-100 rounded-2xl hover:border-blue-200 hover:shadow-md transition-all"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${statusColors[t.status]}`}>
                  <Icon className="w-6 h-6" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                      {t.ticket_no}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColors[t.status]}`}>
                      {t.status}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                      {t.channel}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-800 truncate mb-0.5">{t.subject}</h3>
                  <p className="text-sm text-slate-500 flex items-center gap-2">
                    <span className="font-medium text-slate-700">{t.requester_name}</span>
                    <span className="text-slate-300">•</span>
                    <span>{formatDate(t.received_at)}</span>
                  </p>
                </div>

                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all shrink-0 hidden md:block" />
              </Link>
            );
          })}
        </div>

        {hasMore && (
          <button
            onClick={() => fetchTickets()}
            disabled={loading}
            className="w-full py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? "Memuat..." : "Tampilkan Lebih Banyak"}
          </button>
        )}
      </div>
    </AdminShell>
  );
}
