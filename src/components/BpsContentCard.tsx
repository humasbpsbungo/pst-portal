import { FileText, Calendar, ExternalLink } from 'lucide-react';

interface BpsContentCardProps {
  title: string;
  date: string;
  pdfUrl?: string;
  onClick?: () => void;
}

export default function BpsContentCard({ title, date, pdfUrl, onClick }: BpsContentCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (pdfUrl) {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      onClick={handleClick}
      className="group cursor-pointer rounded-xl bg-white p-4 shadow-soft border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 group-hover:from-blue-100 group-hover:to-blue-200 transition-colors">
          <FileText className="h-6 w-6 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(date)}</span>
          </div>
        </div>
        <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
      </div>
    </div>
  );
}

function formatDate(dateString: string): string {
  try {
    // BPS date format is typically DD-MM-YYYY or YYYY-MM-DD
    const parts = dateString.includes('-') ? dateString.split('-') : [dateString];
    
    if (parts.length === 3) {
      // Check if it's DD-MM-YYYY or YYYY-MM-DD
      const isYearFirst = parts[0].length === 4;
      const day = isYearFirst ? parts[2] : parts[0];
      const month = parts[1];
      const year = isYearFirst ? parts[0] : parts[2];
      
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
      ];
      
      const monthIndex = parseInt(month) - 1;
      const monthName = monthNames[monthIndex] || month;
      
      return `${day} ${monthName} ${year}`;
    }
    
    return dateString;
  } catch (e) {
    return dateString;
  }
}
