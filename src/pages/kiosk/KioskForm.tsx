import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { rpcCreateTicket } from "../../lib/api";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function KioskForm() {
  const q = useQuery();
  const nav = useNavigate();
  const service = (q.get("service") ?? "offline_other").toString();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState(""); // Field baru: Instansi Asal
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const subject =
    service === "pst_consultation"
      ? "Registrasi Offline - Konsultasi Statistik"
      : service === "info_consultation"
      ? "Registrasi Offline - Informasi Publik"
      : "Registrasi Offline - Lainnya";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      if (!name.trim()) throw new Error("Nama wajib diisi.");
      if (!phone.trim()) throw new Error("Nomor HP wajib diisi.");
      if (!institution.trim()) throw new Error("Instansi Asal wajib diisi.");
      
      // Validasi nomor HP (minimal 10 digit, hanya angka dan +)
      const phoneClean = phone.trim().replace(/[\s-]/g, '');
      if (!/^[\d+]{10,15}$/.test(phoneClean)) {
        throw new Error("Nomor HP tidak valid. Gunakan 10-15 digit angka.");
      }
      
      const rows = await rpcCreateTicket({
        p_service: service,
        p_channel: "kiosk",
        p_subject: subject,
        p_description: desc.trim(),
        p_requester_name: name.trim(),
        p_requester_contact: phoneClean,
        p_requester_institution: institution.trim() // Kirim instansi asal
      });
      const row = rows?.[0];
      if (!row) throw new Error("RPC tidak mengembalikan hasil.");
      nav(`/kiosk/registrasi/sukses?ticket_id=${encodeURIComponent(row.ticket_id)}`);
    } catch (e: any) {
      setErr(e?.message ?? "Gagal registrasi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-2xl font-extrabold text-gray-900 dark:text-white">Form Registrasi</div>
      <div className="mt-1 text-gray-500 dark:text-gray-400">{subject}</div>

      <form onSubmit={onSubmit} className="mt-4 space-y-4 rounded-xl bg-white dark:bg-[#1a202c] p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <div>
          <label className="text-sm font-semibold text-gray-900 dark:text-white">Nama *</label>
          <input className="mt-2 w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-gray-900 dark:text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" value={name} onChange={(e) => setName(e.target.value)} placeholder="Masukkan nama Anda" />
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-900 dark:text-white">Nomor HP *</label>
          <input 
            type="tel"
            className="mt-2 w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-gray-900 dark:text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" 
            value={phone} 
            onChange={(e) => setPhone(e.target.value)} 
            placeholder="Contoh: 081234567890" 
          />
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">Nomor HP digunakan sebagai identitas tiket Anda</div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-900 dark:text-white">Instansi Asal *</label>
          <input 
            type="text"
            className="mt-2 w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-gray-900 dark:text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" 
            value={institution} 
            onChange={(e) => setInstitution(e.target.value)} 
            placeholder="Contoh: Dinas Kesehatan Kab. Bungo" 
          />
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">Nama instansi/organisasi/perusahaan asal Anda</div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-900 dark:text-white">Keperluan singkat (opsional)</label>
          <textarea className="mt-2 w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-gray-900 dark:text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Jelaskan keperluan Anda secara singkat" />
        </div>

        {err && <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg">{err}</div>}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => nav("/kiosk/registrasi")} className="flex-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 px-4 py-3 text-gray-700 dark:text-gray-200 font-bold border border-gray-200 dark:border-gray-700 transition-all active:scale-95">
            Kembali
          </button>
          <button disabled={loading} className="flex-1 rounded-lg bg-primary hover:bg-primary/90 px-4 py-3 text-white font-bold shadow-sm disabled:opacity-60 disabled:cursor-not-allowed transition-all active:scale-95">
            {loading ? "Mengirim…" : "Kirim"}
          </button>
        </div>
      </form>
    </div>
  );
}
