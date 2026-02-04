import type { HomeNotice } from "../types";
import { Bell, ArrowRight, Info, AlertTriangle } from "lucide-react";

export default function NoticeCard({ notice }: { notice: HomeNotice }) {
  const title = notice.title ?? "Pengumuman";
  const content = notice.content ?? "";
  const linkText = notice.link_text ?? "Selengkapnya";
  let linkUrl = notice.link_url ?? "";
  
  // Ensure absolute URL if it looks like a domain
  if (linkUrl && !linkUrl.startsWith('http') && !linkUrl.startsWith('/') && !linkUrl.startsWith('#')) {
    linkUrl = `https://${linkUrl}`;
  }
  
  const type = (notice.notice_type || "info").toLowerCase();
  
  const config = {
    info: { icon: Info, bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-100" },
    warning: { icon: AlertTriangle, bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100" },
    danger: { icon: Bell, bg: "bg-red-50", text: "text-red-600", border: "border-red-100" },
  }[type] || { icon: Info, bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-100" };

  return (
    <div className={`mx-4 -mt-6 relative z-20 rounded-2xl p-4 shadow-xl border ${config.bg} ${config.border} flex gap-4 transition-all hover:translate-y-[-2px]`}>
      <div className={`h-10 w-10 shrink-0 rounded-xl bg-white flex items-center justify-center shadow-sm ${config.text}`}>
        <config.icon className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-bold text-slate-900 leading-tight">{title}</div>
        {content && <div className="mt-1 text-[13px] text-slate-600 leading-relaxed line-clamp-2">{content}</div>}
        {linkUrl && (
          <a className={`mt-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${config.text}`} href={linkUrl} target="_blank" rel="noreferrer">
            {linkText} <ArrowRight className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}
