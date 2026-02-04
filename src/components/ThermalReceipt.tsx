import { formatDateTime } from "../lib/format";

interface ThermalReceiptProps {
  ticketNo: string;
  queueNumber: number; // Nomor antrian (1, 2, 3, dst)
  phoneNumber: string; // Nomor HP pemohon (pengganti token, tidak ditampilkan)
  service: string;
  createdAt: string;
}

export default function ThermalReceipt({
  ticketNo,
  queueNumber,
  phoneNumber, // Digunakan untuk identifikasi tapi tidak ditampilkan
  service,
  createdAt,
}: ThermalReceiptProps) {
  // Format nomor antrian menjadi XX (01, 02, dst)
  const formattedQueueNumber = queueNumber.toString().padStart(2, '0');
  
  return (
    <div className="thermal-receipt">
      {/* Header */}
      <div className="text-center font-bold mb-4">
        <div className="text-lg">BPS KABUPATEN BUNGO</div>
        <div className="text-sm">PELAYANAN STATISTIK TERPADU</div>
      </div>
      
      <div className="separator-thin">--------------------------------</div>
      
      {/* Queue Number - Prominent Display */}
      <div className="my-6 text-center">
        <div className="text-sm text-gray-600 mb-2">NOMOR ANTRIAN</div>
        <div className="text-5xl font-bold tracking-wider">{formattedQueueNumber}</div>
      </div>
      
    
      {/* Ticket Info */}
      <div className="my-4 space-y-2">
        <div className="flex justify-between">
          <span className="font-bold">No. Tiket:</span>
          <span className="font-mono font-bold">{ticketNo}</span>
        </div>
      </div>
            
      {/* Service Details */}
      <div className="my-4 space-y-2">
        <div>
          <div className="text-xs text-gray-600">Waktu Registrasi:</div>
          <div className="font-semibold">{formatDateTime(createdAt)}</div>
        </div>
      </div>
      
      <div className="separator-thin">--------------------------------</div>
   </div>
  );
}
