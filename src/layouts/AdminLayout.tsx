import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { fetchCurrentUserRole } from "../lib/api";

type Role = "admin" | "petugas" | null;

export default function AdminLayout() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState<Role>(null);
  const loc = useLocation();

  const checkAuth = async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    if (data.session) {
      const r = await fetchCurrentUserRole();
      setRole(r);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchCurrentUserRole().then(setRole);
      } else {
        setRole(null);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  if (loading) return <div className="p-6">Loading…</div>;

  const isAuthPath = loc.pathname === "/admin/login";

  if (!session && !isAuthPath) {
    return <Navigate to="/admin/login" replace />;
  }

  // Guard for role-protected pages (all except /admin/login)
  if (session && !isAuthPath && role !== "admin" && role !== "petugas") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="bg-rose-50 text-rose-600 p-8 rounded-3xl border border-rose-100 shadow-xl shadow-rose-100/50">
          <h1 className="text-3xl font-black mb-2">Unauthorized</h1>
          <p className="text-slate-600 font-medium max-w-sm mx-auto">
            Maaf, akun Anda tidak memiliki akses ke area operasional petugas atau admin. 
            Silakan hubungi administrator jika ini adalah kesalahan.
          </p>
          <button
            onClick={() => supabase.auth.signOut()}
            className="mt-8 px-8 py-3 bg-rose-600 text-white rounded-2xl font-bold hover:bg-rose-700 transition-all shadow-lg shadow-rose-200"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl p-4 md:p-8">
        <Outlet />
      </div>
    </div>
  );
}

