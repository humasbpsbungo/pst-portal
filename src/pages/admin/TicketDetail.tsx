import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  MessageSquare, 
  User, 
  Building2, 
  Phone, 
  Calendar, 
  Tag, 
  Send,
  Loader2,
  CheckCircle2,
  Clock
} from "lucide-react";
import AdminShell from "../../components/admin/AdminShell";
import { getTicketById, updateTicketStatus, listTicketNotes, addTicketNote } from "../../lib/tickets";
import type { Ticket, TicketNote, TicketStatus } from "../../types";
import { formatDate } from "../../lib/format";

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [notes, setNotes] = useState<TicketNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [status, setStatus] = useState<TicketStatus>("received");

  const loadData = async () => {
    if (!id) return;
    try {
      const [t, n] = await Promise.all([
        getTicketById(id),
        listTicketNotes(id)
      ]);
      setTicket(t);
      setNotes(n);
      setStatus(t.status);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!id) return;
    setSavingStatus(true);
    try {
      await updateTicketStatus(id, status);
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Gagal update status");
    } finally {
      setSavingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newNote.trim()) return;
    setSavingNote(true);
    try {
      await addTicketNote(id, newNote);
      setNewNote("");
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Gagal menambah catatan");
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <AdminShell title="Detail Tiket" backTo="/admin/tickets">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </AdminShell>
    );
  }

  if (!ticket) {
    return (
      <AdminShell title="Detail Tiket" backTo="/admin/tickets">
        <div className="p-12 text-center text-slate-500">Tiket tidak ditemukan.</div>
      </AdminShell>
    );
  }

  return (
    <AdminShell title={`Tiket ${ticket.ticket_no}`} backTo="/admin/tickets">
      <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
        {/* Main Info */}
        <div className="flex-1 p-6 space-y-8">
          <section>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-xl font-bold text-slate-800">{ticket.subject}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-600`}>
                {ticket.channel}
              </span>
            </div>
            <div className="bg-slate-50 rounded-2xl p-5 text-slate-700 leading-relaxed whitespace-pre-wrap">
              {ticket.description || "Tidak ada deskripsi."}
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Informasi Pemohon</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-600">
                  <User className="w-4 h-4" />
                  <span className="font-medium text-slate-800">{ticket.requester_name}</span>
                </div>
                {ticket.requester_institution && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <Building2 className="w-4 h-4" />
                    <span>{ticket.requester_institution}</span>
                  </div>
                )}
                {ticket.requester_contact && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <Phone className="w-4 h-4" />
                    <span>{ticket.requester_contact}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Metadata Tiket</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-600">
                  <Tag className="w-4 h-4" />
                  <span>{ticket.service}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Calendar className="w-4 h-4" />
                  <span>Dibuat: {formatDate(ticket.received_at)}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Clock className="w-4 h-4" />
                  <span>Update: {formatDate(ticket.updated_at)}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              Tindak Lanjut & Catatan
            </h3>
            
            <form onSubmit={handleAddNote} className="mb-8 space-y-3">
              <textarea
                placeholder="Tambah catatan atau tindak lanjut..."
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none min-h-[100px]"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingNote || !newNote.trim()}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-100"
                >
                  {savingNote ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Save Note
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {notes.length === 0 && (
                <p className="text-center py-8 text-slate-400 italic">Belum ada catatan tindak lanjut.</p>
              )}
              {notes.map((n) => (
                <div key={n.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-blue-600">{n.author_name}</span>
                    <span className="text-[10px] text-slate-400">{formatDate(n.created_at)}</span>
                  </div>
                  <p className="text-slate-700 text-sm whitespace-pre-wrap">{n.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Status */}
        <div className="w-full lg:w-72 p-6 bg-slate-50/50">
          <div className="sticky top-6 space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">
                Update Status
              </label>
              <div className="space-y-3">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="received">Received (Masuk)</option>
                  <option value="in_progress">In Progress (Diproses)</option>
                  <option value="need_info">Need Info (Butuh Data)</option>
                  <option value="done">Done (Selesai)</option>
                  <option value="rejected">Rejected (Ditolak)</option>
                </select>
                <button
                  onClick={handleUpdateStatus}
                  disabled={savingStatus || status === ticket.status}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-lg shadow-emerald-100"
                >
                  {savingStatus ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  Simpan Status
                </button>
              </div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Public Token</h4>
              <code className="text-lg font-mono font-bold text-blue-600 tracking-wider">
                {ticket.public_token}
              </code>
              <p className="text-[10px] text-slate-400 mt-2">
                Gunakan token ini untuk melacak tiket di halaman publik.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
