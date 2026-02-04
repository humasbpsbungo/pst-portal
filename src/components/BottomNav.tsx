import { NavLink } from "react-router-dom";
import { Home, Search, LayoutGrid, Info } from "lucide-react";

const Item = ({ to, label, icon: Icon }: { to: string; label: string; icon: any }) => (
  <NavLink
    to={to}
    end={to === "/"}
    className={({ isActive }) =>
      `flex flex-col items-center justify-center gap-1 text-[10px] sm:text-xs transition-colors ${
        isActive ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
      }`
    }
  >
    <div className="flex items-center justify-center h-6 w-6">
      <Icon className="w-5 h-5" />
    </div>
    <span className="font-bold uppercase tracking-tighter">{label}</span>
  </NavLink>
);

export default function BottomNav() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-md">
        <div className="rounded-t-[28px] bg-white/80 backdrop-blur-lg shadow-[0_-8px_30px_rgb(0,0,0,0.04)] border-t border-slate-100 px-6 py-4">
          <div className="flex items-center justify-between">
            <Item to="/" label="Beranda" icon={Home} />
            <Item to="/lacak" label="Lacak" icon={Search} />
            <Item to="/layanan" label="Layanan" icon={LayoutGrid} />
            <Item to="/info" label="Info" icon={Info} />
          </div>
        </div>
      </div>
    </div>
  );
}
