import { ReactNode } from "react";

export default function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="px-4 flex items-end justify-between">
      <div>
        <div className="text-lg font-bold text-slate-900 leading-tight">{title}</div>
        {subtitle && <div className="text-xs uppercase tracking-wider text-slate-500 mt-0.5">{subtitle}</div>}
      </div>
      {action && <div className="shrink-0 mb-0.5">{action}</div>}
    </div>
  );
}
