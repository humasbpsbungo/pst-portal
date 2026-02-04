import { useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabase";

export default function Login() {
  const nav = useNavigate();
  const location = useLocation();
  const redirect = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("redirect") || "/admin/dashboard";
  }, [location.search]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      nav(redirect);
    } catch (e: any) {
      setErr(e?.message ?? "Gagal login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-soft border border-slate-100">
        <div className="text-xl font-extrabold text-slate-900">Login Petugas</div>
        <div className="mt-1 text-sm text-slate-600">Gunakan akun Supabase Auth</div>

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <div>
            <div className="text-sm font-semibold">Email</div>
            <input className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <div className="text-sm font-semibold">Password</div>
            <input type="password" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {err && <div className="text-sm text-red-600">{err}</div>}

          <button disabled={loading} className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white shadow-soft disabled:opacity-60">
            {loading ? "Masuk…" : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
