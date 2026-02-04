import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";
import ServiceItemCard from "../components/ServiceItemCard";
import { fetchCategories, fetchAllItems } from "../lib/api";
import type { CmsCategory, CmsItem } from "../types";

export default function Services() {
  const nav = useNavigate();
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [items, setItems] = useState<CmsItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [cats, its] = await Promise.all([
          fetchCategories(),
          fetchAllItems()
        ]);
        setCategories(cats);
        setItems(its);
      } catch (e: any) {
        setErr(e?.message ?? "Gagal memuat data layanan.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const [searchParams] = useSearchParams();
  const filterByCat = searchParams.get("cat");

  const filteredItems = useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return items;
    return items.filter((it) => {
      const t = (it.title ?? it.name ?? "").toString().toLowerCase();
      const d = (it.description ?? "").toString().toLowerCase();
      return t.includes(s) || d.includes(s);
    });
  }, [items, search]);

  const categoriesWithItems = useMemo(() => {
    return categories
      .filter(cat => !filterByCat || cat.slug === filterByCat || cat.name.toLowerCase() === filterByCat.toLowerCase())
      .map(cat => ({
        ...cat,
        items: filteredItems.filter(it => it.category_id === cat.id)
      })).filter(cat => cat.items.length > 0);
  }, [categories, filteredItems, filterByCat]);

  function handleClick(item: CmsItem) {
    const kind = (item.kind ?? "external_link").toString();
    if (kind === "internal_form") {
      const target = item.internal_target;
      if (target) nav(`/form/${target}`);
      return;
    }
    if (item.url) {
      let url = item.url;
      if (!url.startsWith('http') && !url.startsWith('/') && !url.startsWith('#')) {
        url = `https://${url}`;
      }
      window.open(url, item.open_new_tab === false ? "_self" : "_blank", "noreferrer");
    }
  }

  return (
    <div className="px-4 pt-4">
      <SectionTitle title="Layanan" subtitle="Pelayanan Statistik Terpadu BPS Kab. Bungo" />

      <div className="mt-4">
        <div className="relative">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari layanan (misal: data, konsultasi, ppid)…"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pl-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm"
          />
          <div className="absolute left-4 top-3.5 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-8">
        {loading && (
          <div className="space-y-6">
            {[0, 1].map((i) => (
              <div key={i} className="space-y-3">
                <div className="h-6 w-32 rounded bg-slate-100 animate-pulse" />
                {[0, 1].map((j) => (
                  <div key={j} className="h-24 rounded-2xl bg-white border border-slate-100 shadow-soft animate-pulse" />
                ))}
              </div>
            ))}
          </div>
        )}

        {!loading && err && (
          <div className="rounded-2xl bg-white p-4 text-sm text-red-600 shadow-soft border border-red-100">{err}</div>
        )}

        {!loading && !err && categoriesWithItems.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-soft border border-slate-100 transition-all">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-300">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="mt-4 text-base font-bold text-slate-900">Layanan tidak ditemukan</div>
            <div className="mt-1 text-sm text-slate-500">Coba kata kunci lain atau hubungi petugas kami.</div>
            {search && (
               <button 
                onClick={() => setSearch("")}
                className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
               >
                 Hapus Pencarian
               </button>
            )}
          </div>
        )}

        {!loading && !err && categoriesWithItems.map((cat) => (
          <div key={cat.id} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <div className="h-6 w-1 bg-blue-600 rounded-full" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                {cat.name}
              </h2>
              <span className="ml-auto text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {cat.items.length}
              </span>
            </div>
            
            <div className="space-y-3">
              {cat.items.map((it) => (
                <ServiceItemCard 
                  key={it.id} 
                  item={it} 
                  icon={cat.icon}
                  onClick={() => handleClick(it)} 
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="h-20" />
    </div>
  );
}
