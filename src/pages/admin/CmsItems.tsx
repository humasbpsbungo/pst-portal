import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Save, ToggleLeft, ToggleRight, Loader2, ExternalLink, Link as LinkIcon, Info } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import Modal from '../../components/admin/Modal';
import { listItems, createItem, updateItem, deleteItem, listCategories } from '../../lib/cms';
import type { CmsItem, CmsCategory } from '../../types';

const INTERNAL_TARGETS = [
  { value: 'pst_consultation', label: 'Konsultasi Statistik' },
  { value: 'pst_data_request', label: 'Permintaan Data' },
  { value: 'pst_recommendation', label: 'Rekomendasi Statistik' },
  { value: 'info_public_site', label: 'Website PPID' },
  { value: 'info_public_request', label: 'Permohonan Informasi' },
  { value: 'info_consultation', label: 'Konsultasi Layanan PPID' },
  { value: 'complaint_pst', label: 'Pengaduan PST' },
  { value: 'complaint_external', label: 'Pengaduan Eksternal' },
  { value: 'offline_other', label: 'Layanan Offline Lainnya' },
];

export default function CmsItems() {
  const [items, setItems] = useState<(CmsItem & { category_name?: string })[]>([]);
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<CmsItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline edit state
  const [sortOrders, setSortOrders] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const data = await listCategories();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const data = await listItems();
      setItems(data);
      const orders: Record<string, number> = {};
      data.forEach(i => { orders[i.id] = i.sort_order || 0; });
      setSortOrders(orders);
    } catch (err) {
      console.error(err);
      alert('Failed to load items');
    } finally {
      setLoading(false);
    }
  }

  const filtered = items.filter(i => {
    const matchesSearch = (i.title || '').toLowerCase().includes(search.toLowerCase());
    const matchesActive = filterActive === 'all' ? true :
                          filterActive === 'active' ? i.is_active : !i.is_active;
    const matchesCat = filterCategory === 'all' ? true : i.category_id === filterCategory;
    return matchesSearch && matchesActive && matchesCat;
  });

  const handleOpenModal = (item?: CmsItem) => {
    setErrorMsg(null);
    setEditingItem(item || { 
      title: '', 
      category_id: categories[0]?.id || '', 
      is_active: true, 
      sort_order: 0,
      kind: 'external_link',
      open_new_tab: true
    });
    setIsModalOpen(true);
  };

  const handleError = (err: any) => {
    console.error(err);
    let msg = err.message || 'An error occurred';
    
    // Check if error is about missing columns
    if (msg.includes('column') && (msg.includes('kind') || msg.includes('url') || msg.includes('internal_target'))) {
      msg = `Database Error: Some columns (kind, url, etc) are missing in Table 'pst_service_items'.\n\nRun this SQL in Supabase:\nALTER TABLE pst_service_items ADD COLUMN kind text, ADD COLUMN url text, ADD COLUMN open_new_tab boolean DEFAULT true, ADD COLUMN internal_target text, ADD COLUMN note_public text;`;
    }
    setErrorMsg(msg);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.title || !editingItem?.category_id) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      if (editingItem.id) {
        await updateItem(editingItem.id, editingItem);
      } else {
        await createItem(editingItem);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      handleError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteItem(id);
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleActive = async (item: CmsItem) => {
    try {
      await updateItem(item.id, { is_active: !item.is_active });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const saveSortOrder = async (id: string) => {
    try {
      await updateItem(id, { sort_order: sortOrders[id] });
      setItems(prev => prev.map(i => i.id === id ? { ...i, sort_order: sortOrders[id] } : i));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <AdminShell 
      title="Service Items" 
      backTo="/admin/cms"
      actions={
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add Item</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            />
          </div>
          <select 
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select 
            value={filterActive}
            onChange={(e: any) => setFilterActive(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
          >
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 border-b border-slate-100">Item</th>
                <th className="px-6 py-4 border-b border-slate-100">Category</th>
                <th className="px-6 py-4 border-b border-slate-100">Type</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Order</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Status</th>
                <th className="px-6 py-4 border-b border-slate-100 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No items found.</td></tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group text-sm">
                    <td className="px-6 py-4 leading-tight">
                      <div className="font-bold text-slate-800">{item.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs whitespace-nowrap">
                        {item.category_name || 'No Category'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {item.kind === 'external_link' ? (
                        <div className="flex items-center gap-1 text-xs text-blue-600">
                          <ExternalLink className="w-3 h-3" /> External
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-xs text-purple-600">
                          <LinkIcon className="w-3 h-3" /> Internal
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-center">
                        <input 
                          type="number"
                          value={sortOrders[item.id] ?? 0}
                          onChange={(e) => setSortOrders({ ...sortOrders, [item.id]: parseInt(e.target.value) || 0 })}
                          className="w-12 text-center border border-slate-200 rounded px-1 py-0.5"
                        />
                        <button onClick={() => saveSortOrder(item.id)} className="p-1 text-blue-500 opacity-0 group-hover:opacity-100"><Save className="w-3 h-3" /></button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => toggleActive(item)} className={item.is_active ? 'text-green-500' : 'text-slate-300'}>
                        {item.is_active ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleOpenModal(item)} className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingItem?.id ? 'Edit Service Item' : 'Create Service Item'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm whitespace-pre-wrap">
              <div className="flex items-center gap-2 font-bold mb-1"><Info className="w-4 h-4" /> Error Details</div>
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Category *</label>
              <select 
                required
                value={editingItem?.category_id || ''}
                onChange={e => setEditingItem({ ...editingItem, category_id: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="" disabled>Select Category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Title *</label>
              <input 
                required
                type="text"
                value={editingItem?.title || ''}
                onChange={e => setEditingItem({ ...editingItem, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-2">Service Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-lg border border-slate-200">
                  <input 
                    type="radio" 
                    name="kind" 
                    value="external_link" 
                    checked={editingItem?.kind === 'external_link'} 
                    onChange={e => setEditingItem({ ...editingItem, kind: e.target.value })}
                  />
                  <span className="text-sm font-medium">External Link</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-lg border border-slate-200">
                  <input 
                    type="radio" 
                    name="kind" 
                    value="internal_form" 
                    checked={editingItem?.kind === 'internal_form'} 
                    onChange={e => setEditingItem({ ...editingItem, kind: e.target.value })}
                  />
                  <span className="text-sm font-medium">Internal Form</span>
                </label>
              </div>
            </div>

            {editingItem?.kind === 'external_link' ? (
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-1">URL</label>
                <input 
                  type="url"
                  value={editingItem?.url || ''}
                  onChange={e => setEditingItem({ ...editingItem, url: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                  placeholder="https://..."
                />
                <label className="flex items-center gap-2 mt-2">
                  <input 
                    type="checkbox"
                    checked={editingItem?.open_new_tab ?? true}
                    onChange={e => setEditingItem({ ...editingItem, open_new_tab: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-xs text-slate-600">Open in new tab</span>
                </label>
              </div>
            ) : (
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-1">Internal Target (Form Path)</label>
                <select 
                  value={editingItem?.internal_target || ''}
                  onChange={e => setEditingItem({ ...editingItem, internal_target: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="" disabled>Pilih Target Form</option>
                  {INTERNAL_TARGETS.map(t => (
                    <option key={t.value} value={t.value}>
                      {t.label} ({t.value})
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-slate-500 italic">
                  * Memilih target akan mengarahkan user ke form internal yang sesuai.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Requirements</label>
              <textarea 
                rows={3}
                value={editingItem?.requirements || ''}
                onChange={e => setEditingItem({ ...editingItem, requirements: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm"
                placeholder="List items, separated by comma or new line..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Processing Time</label>
              <input 
                type="text"
                value={editingItem?.processing_time || ''}
                onChange={e => setEditingItem({ ...editingItem, processing_time: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm"
                placeholder="e.g. 1-2 Working Days"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Sort Order</label>
              <input 
                type="number"
                value={editingItem?.sort_order ?? 0}
                onChange={e => setEditingItem({ ...editingItem, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex items-end pb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={editingItem?.is_active ?? true}
                  onChange={e => setEditingItem({ ...editingItem, is_active: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <span className="text-sm font-bold text-slate-700">Active</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-medium">Cancel</button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 font-medium">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Item
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
