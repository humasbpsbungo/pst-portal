import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListTree, Package, Bell, ChevronRight, AlertCircle, LogOut, Info } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import { fetchCurrentUserRole } from '../../lib/api';
import { supabase } from '../../lib/supabase';

export default function CmsHome() {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkRole() {
      try {
        const r = await fetchCurrentUserRole();
        setRole(r);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    checkRole();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Checking permissions...</div>;

  if (role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Unauthorized</h2>
        <p className="text-slate-500 mb-6">You do not have permission to access this area.</p>
        <button
          onClick={() => supabase.auth.signOut()}
          className="flex items-center gap-2 px-6 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    );
  }

  const modules = [
    {
      title: 'Categories',
      description: 'Manage service categories like PST, Public Info, etc.',
      icon: ListTree,
      to: '/admin/cms/categories',
      color: 'bg-blue-500',
    },
    {
      title: 'Service Items',
      description: 'Manage individual services, links, and forms within categories.',
      icon: Package,
      to: '/admin/cms/items',
      color: 'bg-purple-500',
    },
    {
      title: 'Home Notices',
      description: 'Manage announcement banners on the home page.',
      icon: Bell,
      to: '/admin/cms/notices',
      color: 'bg-amber-500',
    },
    {
      title: 'Info Page',
      description: 'Manage operating hours, contact info, and FAQ on the Info page.',
      icon: Info,
      to: '/admin/cms/info',
      color: 'bg-emerald-500',
    },
  ];

  return (
    <AdminShell title="CMS Management">
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className="group flex items-start gap-4 p-6 bg-slate-50 hover:bg-white rounded-2xl border border-transparent hover:border-slate-200 hover:shadow-xl transition-all duration-300"
            >
              <div className={`w-12 h-12 ${m.color} text-white rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                <m.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-slate-800">{m.title}</h3>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-800 transition-colors" />
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {m.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
