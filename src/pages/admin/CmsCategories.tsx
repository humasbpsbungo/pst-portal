import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Save, X, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import Modal from '../../components/admin/Modal';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../../lib/cms';
import type { CmsCategory } from '../../types';

export default function CmsCategories() {
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Partial<CmsCategory> | null>(null);
  const [saving, setSaving] = useState(false);

  // Inline edit state
  const [sortOrders, setSortOrders] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await listCategories();
      setCategories(data);
      // Initialize sort orders
      const orders: Record<string, number> = {};
      data.forEach(c => { orders[c.id] = c.sort_order || 0; });
      setSortOrders(orders);
    } catch (err) {
      console.error(err);
      alert('Failed to load categories');
    } finally {
      setLoading(false);
    }
  }

  const filtered = categories.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          (c.slug || '').toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterActive === 'all' ? true :
                          filterActive === 'active' ? c.is_active : !c.is_active;
    return matchesSearch && matchesFilter;
  });

  const handleOpenModal = (cat?: CmsCategory) => {
    setEditingCat(cat || { name: '', slug: '', is_active: true, sort_order: 0 });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat?.name) return;
    setSaving(true);
    try {
      if (editingCat.id) {
        await updateCategory(editingCat.id, editingCat);
      } else {
        await createCategory(editingCat);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error saving category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await deleteCategory(id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error deleting category');
    }
  };

  const toggleActive = async (cat: CmsCategory) => {
    try {
      await updateCategory(cat.id, { is_active: !cat.is_active });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error updating status');
    }
  };

  const saveSortOrder = async (id: string) => {
    try {
      await updateCategory(id, { sort_order: sortOrders[id] });
      // update local state to avoid full reload if preferred, but loadData is safer
      setCategories(prev => prev.map(c => c.id === id ? { ...c, sort_order: sortOrders[id] } : c));
    } catch (err: any) {
      alert(err.message || 'Error updating order');
    }
  };

  return (
    <AdminShell 
      title="Categories" 
      backTo="/admin/cms"
      actions={
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name or slug..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500">Filter:</span>
            <select 
              value={filterActive}
              onChange={(e: any) => setFilterActive(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 outline-none"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 border-b border-slate-100">Name</th>
                <th className="px-6 py-4 border-b border-slate-100">Slug</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Order</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Status</th>
                <th className="px-6 py-4 border-b border-slate-100 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    Loading categories...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No categories found.
                  </td>
                </tr>
              ) : (
                filtered.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{cat.name}</div>
                      {cat.description && <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{cat.description}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{cat.slug || '-'}</code>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-center">
                        <input 
                          type="number"
                          value={sortOrders[cat.id] ?? 0}
                          onChange={(e) => setSortOrders({ ...sortOrders, [cat.id]: parseInt(e.target.value) || 0 })}
                          className="w-12 text-center text-sm border border-slate-200 rounded px-1 py-0.5"
                        />
                        <button 
                          onClick={() => saveSortOrder(cat.id)}
                          className="p-1 text-blue-500 hover:bg-blue-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Save order"
                        >
                          <Save className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => toggleActive(cat)}
                        className={`transition-colors ${cat.is_active ? 'text-green-500' : 'text-slate-300'}`}
                        title={cat.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {cat.is_active ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => handleOpenModal(cat)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(cat.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
        title={editingCat?.id ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Name *</label>
              <input 
                required
                type="text"
                value={editingCat?.name || ''}
                onChange={e => setEditingCat({ ...editingCat, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Pelayanan Statistik"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Slug *</label>
              <input 
                required
                type="text"
                value={editingCat?.slug || ''}
                onChange={e => setEditingCat({ ...editingCat, slug: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. pst"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Icon (Lucide name or URL)</label>
            <input 
              type="text"
              value={editingCat?.icon || ''}
              onChange={e => setEditingCat({ ...editingCat, icon: e.target.value })}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              placeholder="e.g. LayoutDashboard"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Description</label>
            <textarea 
              rows={3}
              value={editingCat?.description || ''}
              onChange={e => setEditingCat({ ...editingCat, description: e.target.value })}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              placeholder="Short description for this category..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Sort Order</label>
              <input 
                type="number"
                value={editingCat?.sort_order ?? 0}
                onChange={e => setEditingCat({ ...editingCat, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex items-end pb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={editingCat?.is_active ?? true}
                  onChange={e => setEditingCat({ ...editingCat, is_active: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-bold text-slate-700">Active</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-medium"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 font-medium"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
