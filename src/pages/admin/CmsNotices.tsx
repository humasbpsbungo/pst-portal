import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Save, ToggleLeft, ToggleRight, Loader2, Info } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import Modal from '../../components/admin/Modal';
import { listNotices, createNotice, updateNotice, deleteNotice } from '../../lib/cms';
import type { HomeNotice } from '../../types';

export default function CmsNotices() {
  const [notices, setNotices] = useState<HomeNotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Partial<HomeNotice> | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline edit state
  const [sortOrders, setSortOrders] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await listNotices();
      setNotices(data);
      const orders: Record<string, number> = {};
      data.forEach(n => { orders[n.id] = n.sort_order || 0; });
      setSortOrders(orders);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('column')) {
         alert('Database Error: Some columns are missing in Table "pst_home_notice". Please run "NOTIFY pgrst, \'reload schema\';" in Supabase SQL Editor.');
      } else {
         alert('Failed to load notices: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  const filtered = notices.filter(n => {
    return (n.title || '').toLowerCase().includes(search.toLowerCase()) || 
           (n.content || '').toLowerCase().includes(search.toLowerCase());
  });

  const handleOpenModal = (notice?: HomeNotice) => {
    setErrorMsg(null);
    setEditingNotice(notice || { 
      title: '', 
      content: '', 
      notice_type: 'info', 
      is_active: true, 
      sort_order: 0 
    });
    setIsModalOpen(true);
  };

  const handleSaveError = (err: any) => {
    console.error(err);
    let msg = err.message || 'An error occurred';
    
    // Check if error is about missing columns
    if (msg.includes('column')) {
      msg = `Database Error: Column mismatch in Table 'pst_home_notice'.\n\nPossible Causes:\n1. Column name is different (e.g. 'type' instead of 'notice_type')\n2. Schema cache is stale.\n\nSolution:\nRun this SQL in Supabase:\nALTER TABLE pst_home_notice ADD COLUMN IF NOT EXISTS notice_type text, ADD COLUMN IF NOT EXISTS link_url text, ADD COLUMN IF NOT EXISTS link_text text;\nNOTIFY pgrst, 'reload schema';`;
    }
    setErrorMsg(msg);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNotice?.title) return;
    setSaving(true);
    try {
      if (editingNotice.id) {
        await updateNotice(editingNotice.id, editingNotice);
      } else {
        await createNotice(editingNotice);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      handleSaveError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteNotice(id);
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleActive = async (notice: HomeNotice) => {
    try {
      await updateNotice(notice.id, { is_active: !notice.is_active });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const saveSortOrder = async (id: string) => {
    try {
      await updateNotice(id, { sort_order: sortOrders[id] });
      setNotices(prev => prev.map(n => n.id === id ? { ...n, sort_order: sortOrders[id] } : n));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <AdminShell 
      title="Home Notices" 
      backTo="/admin/cms"
      actions={
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add Notice</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search notices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            />
          </div>
        </div>

        {/* List */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 border-b border-slate-100">Notice Content</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Order</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Status</th>
                <th className="px-6 py-4 border-b border-slate-100 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">No notices found.</td></tr>
              ) : (
                filtered.map((notice) => (
                  <tr key={notice.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 mb-1">
                         <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                           notice.notice_type === 'warning' ? 'bg-amber-100 text-amber-700' :
                           notice.notice_type === 'danger' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                         }`}>
                           {notice.notice_type || 'info'}
                         </span>
                         <h4 className="font-bold text-slate-800">{notice.title}</h4>
                      </div>
                      <p className="text-sm text-slate-500 line-clamp-1">{notice.content}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-center">
                        <input 
                          type="number"
                          value={sortOrders[notice.id] ?? 0}
                          onChange={(e) => setSortOrders({ ...sortOrders, [notice.id]: parseInt(e.target.value) || 0 })}
                          className="w-12 text-center border border-slate-200 rounded px-1 py-0.5 text-sm"
                        />
                        <button onClick={() => saveSortOrder(notice.id)} className="p-1 text-blue-500 opacity-0 group-hover:opacity-100"><Save className="w-3 h-3" /></button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => toggleActive(notice)} className={notice.is_active ? 'text-green-500' : 'text-slate-300'}>
                        {notice.is_active ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleOpenModal(notice)} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(notice.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingNotice?.id ? 'Edit Notice' : 'Create Notice'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm whitespace-pre-wrap">
              <div className="flex items-center gap-2 font-bold mb-1"><Info className="w-4 h-4" /> Error Details</div>
              {errorMsg}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Title *</label>
              <input 
                required
                type="text"
                value={editingNotice?.title || ''}
                onChange={e => setEditingNotice({ ...editingNotice, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Type</label>
              <select 
                value={editingNotice?.notice_type || 'info'}
                onChange={e => setEditingNotice({ ...editingNotice, notice_type: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="info">Info (Blue)</option>
                <option value="warning">Warning (Amber)</option>
                <option value="danger">Danger (Red)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Sort Order</label>
              <input 
                type="number"
                value={editingNotice?.sort_order ?? 0}
                onChange={e => setEditingNotice({ ...editingNotice, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Content</label>
            <textarea 
              rows={3}
              value={editingNotice?.content || ''}
              onChange={e => setEditingNotice({ ...editingNotice, content: e.target.value })}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Link URL</label>
              <input 
                type="text"
                value={editingNotice?.link_url || ''}
                onChange={e => setEditingNotice({ ...editingNotice, link_url: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="https://... or /path"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Link Text</label>
              <input 
                type="text"
                value={editingNotice?.link_text || ''}
                onChange={e => setEditingNotice({ ...editingNotice, link_text: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="e.g. Learn More"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox"
              checked={editingNotice?.is_active ?? true}
              onChange={e => setEditingNotice({ ...editingNotice, is_active: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600"
            />
            <span className="text-sm font-bold text-slate-700">Display this notice</span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium">Cancel</button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 disabled:opacity-50 font-medium">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Notice
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
