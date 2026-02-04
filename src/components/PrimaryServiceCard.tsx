import { ReactNode } from "react";

type ColorTheme = "emerald" | "orange" | "blue" | "purple";

export default function PrimaryServiceCard({
  title,
  icon,
  color,
  onClick
}: {
  title: string;
  icon: ReactNode;
  color: ColorTheme;
  onClick: () => void;
}) {
  const colorStyles = {
    emerald: "bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-emerald-200",
    orange: "bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-200",
    blue: "bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-blue-200",
    purple: "bg-gradient-to-br from-purple-400 to-purple-600 text-white shadow-purple-200",
  };

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-3 transition hover:scale-105 active:scale-95"
    >
      <div 
        className={`h-16 w-16 rounded-[20px] flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110 ${colorStyles[color]}`}
      >
        <div className="w-8 h-8">
            {icon}
        </div>
      </div>
      <span className="text-xs font-semibold text-slate-600 text-center leading-tight">
        {title}
      </span>
    </button>
  );
}
