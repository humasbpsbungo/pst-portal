import { useState } from "react";
import { Search, Ticket, ShieldCheck, Clock, Layers, Calendar, Phone, AlertCircle, Loader2, Hash } from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import { Button, FieldLabel, Input } from "../components/Field";
import { rpcGetTicketPublic, rpcGetTicketByPhone } from "../lib/api";
import { formatDateTime } from "../lib/format";
import type { PublicTicket } from "../types";

export default function Track() {
  const [ticketNo, setTicketNo] = useState("");
  const [identifier, setIdentifier] = useState(""); // Could be token or phone
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<PublicTicket | null>(null);

  // Detect if identifier is phone number (digits only, 10-15 chars)
  const isPhoneNumber = (str: string): boolean => {
    const cleaned = str.trim().replace(/[\s-]/g, '');
    return /^[\d+]{10,15}$/.test(cleaned);
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setData(null);
    
    try {
      const ticketNoTrimmed = ticketNo.trim();
      const identifierTrimmed = identifier.trim();
      
      if (!ticketNoTrimmed || !identifierTrimmed) {
        throw new Error("Nomor tiket dan identifier wajib diisi.");
      }

      let res: PublicTicket | null = null;

      // Try phone number first if it looks like a phone
      if (isPhoneNumber(identifierTrimmed)) {
        const phoneClean = identifierTrimmed.replace(/[\s-]/g, '');
        res = await rpcGetTicketByPhone(ticketNoTrimmed, phoneClean);
      }
      
      // If not found or not a phone, try with token
      if (!res) {
        res = await rpcGetTicketPublic(ticketNoTrimmed, identifierTrimmed);
      }

      if (!res) {
        setErr("Tiket tidak ditemukan. Periksa kembali nomor tiket dan nomor HP/token Anda.");
      } else {
        setData(res);
      }
    } catch (e: any) {
      setErr(e?.message ?? "Gagal melacak tiket.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-4 pt-4">
      <SectionTitle title="Cek Status" subtitle="Lacak tiket permintaan/layanan" />

      <form onSubmit={onSubmit} className="mt-4 space-y-4 rounded-[24px] bg-white p-6 shadow-soft border border-slate-100">
        <div className="space-y-4">
          <div className="relative">
            <FieldLabel>Nomor Tiket</FieldLabel>
            <div className="relative mt-1">
              <Ticket className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                value={ticketNo} 
                onChange={(e) => setTicketNo(e.target.value)} 
                placeholder="PST-20260107-XXXX" 
                className="pl-10"
              />
            </div>
          </div>
          <div className="relative">
            <FieldLabel>Nomor HP / Token</FieldLabel>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                value={identifier} 
                onChange={(e) => setIdentifier(e.target.value)} 
                placeholder="081234567890 atau token" 
                className="pl-10"
              />
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Masukkan nomor HP (untuk tiket kiosk) atau token (untuk tiket online)
            </div>
          </div>
        </div>
        
        <Button 
          type="submit" 
          disabled={loading || !ticketNo.trim() || !identifier.trim()}
          className="flex items-center justify-center gap-2"
        >
          {loading ? (
             <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          {loading ? "Melacak…" : "Lacak Sekarang"}
        </Button>

        {err && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-xl border border-red-100 italic">
            <AlertCircle className="w-4 h-4" />
            {err}
          </div>
        )}
      </form>

      {data && (
        <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="rounded-[24px] bg-slate-900 p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Ticket className="w-24 h-24 rotate-12" />
            </div>
            
            <div className="relative z-10">
              <div className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-1">Status Tiket</div>
              <div className="text-xl font-black mb-6 leading-tight">{data.subject}</div>
              
              <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                {/* Queue Number - Only show for kiosk tickets */}
                {data.queue_number && (
                  <div className="flex gap-3 col-span-2">
                    <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-yellow-300">
                      <Hash className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Nomor Antrian</div>
                      <div className="text-2xl font-black text-white">{data.queue_number.toString().padStart(2, '0')}</div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-blue-300">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Status</div>
                    <div className="text-sm font-bold text-white capitalize">{data.status}</div>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-purple-300">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Layanan</div>
                    <div className="text-sm font-bold text-white truncate max-w-[100px]">{data.service}</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Diterima</div>
                    <div className="text-sm font-bold text-white">{formatDateTime(data.received_at).split(',')[0]}</div>
                  </div>
                </div>
              </div>

              {data.description && (
                <div className="mt-8 pt-6 border-t border-white/10 text-xs text-slate-400 italic">
                  "{data.description}"
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="h-6" />
    </div>
  );
}
