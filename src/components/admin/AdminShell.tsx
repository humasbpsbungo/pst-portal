import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, ListTree, Package, Bell, ArrowLeft, Settings, LogOut } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminShellProps {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  backTo?: string;
}

export default function AdminShell({ title, children, actions, backTo }: AdminShellProps) {
  const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/tickets', icon: ListTree, label: 'Tiket' },
    { to: '/admin/cms', icon: Settings, label: 'CMS Home' },
    { to: '/admin/cms/categories', icon: ListTree, label: 'Categories' },
    { to: '/admin/cms/items', icon: Package, label: 'Service Items' },
    { to: '/admin/cms/notices', icon: Bell, label: 'Home Notices' },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header/Nav for CMS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {backTo && (
            <Link 
              to={backTo}
              className="p-2 hover:bg-white rounded-full transition-colors shadow-sm"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
          )}
          <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          {actions}
          <button
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-1 space-y-1">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                      : 'text-slate-600 hover:bg-white hover:shadow-sm'
                  }`
                }
                end={item.to === '/admin/cms' || item.to === '/admin/dashboard'}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-soft border border-slate-100 min-h-[60vh] overflow-hidden">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
