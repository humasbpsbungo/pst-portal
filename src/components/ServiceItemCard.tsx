import type { CmsItem } from "../types";
import DynamicIcon from "./DynamicIcon";

function getTitle(item: CmsItem): string {
  return (item.title ?? item.name ?? "Layanan").toString();
}

export default function ServiceItemCard({
  item,
  icon,
  onClick
}: {
  item: CmsItem;
  icon?: string | null;
  onClick: () => void;
}) {
  const title = getTitle(item);
  const desc = item.description ?? "";
  const req = item.requirements ?? "";

  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl bg-white p-4 text-left shadow-soft border border-slate-100 transition active:scale-[0.99] group hover:border-blue-200 hover:shadow-lg transition-all"
    >
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
          <DynamicIcon name={icon || "Box"} className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors uppercase tracking-tight">{title}</div>
            <div className="text-slate-300 group-hover:text-blue-500 transition-colors bg-slate-50 group-hover:bg-blue-50 w-6 h-6 rounded-full flex items-center justify-center text-xs">›</div>
          </div>
          {desc && <div className="mt-1 text-sm text-slate-600 line-clamp-2 leading-snug">{desc}</div>}
          {req && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded-lg w-fit">
              <span className="text-slate-400">Syarat:</span> {req}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
