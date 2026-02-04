import { Outlet } from "react-router-dom";

export default function DisplayLayout() {
  return (
    <div className="min-h-screen bg-[#0b3a75] text-white">
      <Outlet />
    </div>
  );
}
