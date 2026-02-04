import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "../components/BottomNav";

export default function PublicLayout() {
  const { pathname } = useLocation();
  const hideNav = pathname.startsWith("/kiosk") || pathname.startsWith("/admin") || pathname.startsWith("/display");

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-md min-h-screen pb-24">
        <Outlet />
      </div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
