import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Printer, CheckCircle, Home } from "lucide-react";
import ThermalReceipt from "../../components/ThermalReceipt";
import { getTicketById } from "../../lib/tickets";
import type { Ticket } from "../../types";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function KioskSuccess() {
  const q = useQuery();
  const nav = useNavigate();
  const ticketId = q.get("ticket_id") ?? "";
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ticketId) {
      getTicketById(ticketId)
        .then(setTicket)
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    const t = setTimeout(() => nav("/kiosk/registrasi"), 30000);
    return () => clearTimeout(t);
  }, [nav]);

  const handlePrint = () => {
    window.print();
  };

  const handleDone = () => {
    nav("/kiosk/registrasi");
  };

  if (loading) {
    return (
      <div className="text-center text-gray">
        <div className="text-2xl font-bold">Memuat data tiket...</div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center text-gray">
        <div className="text-2xl font-bold mb-4">Tiket tidak ditemukan</div>
        <button
          onClick={handleDone}
          className="px-8 py-4 bg-gray text-slate-900 rounded-2xl font-bold shadow-lg"
        >
          Kembali
        </button>
      </div>
    );
  }

  // Format nomor antrian dengan padding
  const queueNumber = ticket.queue_number ?? 0;
  const formattedQueueNumber = queueNumber.toString().padStart(2, '0');

  return (
    <div className="max-w-2xl mx-auto">
      {/* Success Message with Queue Number */}
      <div className="text-center mb-8 no-print">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-4">
          <CheckCircle className="w-12 h-12 text-gray" />
        </div>
        <h1 className="text-4xl font-black text-gray mb-2">Registrasi Berhasil!</h1>
        <p className="text-xl text-gray/80 mb-4">Silakan ambil struk antrian Anda</p>
        
        {/* Queue Number Display */}
        <div className="bg-gray/10 backdrop-blur-sm rounded-2xl p-6 border-2 border-gray/30 inline-block">
          <div className="text-gray/80 text-sm mb-2">NOMOR ANTRIAN ANDA</div>
          <div className="text-7xl font-black text-gray tracking-wider">{formattedQueueNumber}</div>
        </div>
      </div>

      {/* Thermal Receipt Preview */}
      <div className="bg-gray rounded-3xl shadow-2xl p-8 mb-6">
        <ThermalReceipt
          ticketNo={ticket.ticket_no}
          queueNumber={queueNumber}
          phoneNumber={ticket.requester_contact ?? ""}
          service={ticket.service}
          createdAt={ticket.received_at}
        />
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4 no-print">
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-3 px-6 py-6 bg-blue-600 text-gray rounded-2xl font-black text-xl shadow-xl hover:bg-blue-700 transition-all"
        >
          <Printer className="w-8 h-8" />
          Cetak Struk
        </button>
        <button
          onClick={handleDone}
          className="flex items-center justify-center gap-3 px-6 py-6 bg-gray/10 text-gray rounded-2xl font-black text-xl border-2 border-gray/30 hover:bg-gray/20 transition-all"
        >
          <Home className="w-8 h-8" />
          Selesai
        </button>
      </div>

      {/* Auto-return notice */}
      <div className="text-center mt-6 text-gray/60 text-sm no-print">
        Kembali otomatis dalam 30 detik...
      </div>
    </div>
  );
}
