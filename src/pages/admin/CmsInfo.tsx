import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Save, ToggleLeft, ToggleRight, Loader2, Info } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import Modal from '../../components/admin/Modal';
import { listInfoBlocks, createInfoBlock, updateInfoBlock, deleteInfoBlock, InfoBlock } from '../../lib/cms';

export default function CmsInfo() {
  const [blocks, setBlocks] = useState<InfoBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<Partial<InfoBlock> | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline edit state for sort order
  const [sortOrders, setSortOrders] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await listInfoBlocks();
      setBlocks(data);
      const orders: Record<string, number> = {};
      data.forEach(b => { orders[b.id] = b.sort_order || 0; });
      setSortOrders(orders);
    } catch (err: any) {
      console.error(err);
      alert('Failed to load info blocks: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = blocks.filter(b => {
    return (b.title || '').toLowerCase().includes(search.toLowerCase()) || 
           (b.key || '').toLowerCase().includes(search.toLowerCase());
  });

  const handleOpenModal = (block?: InfoBlock) => {
    setErrorMsg(null);
    setEditingBlock(block || { 
      key: '', 
      title: '', 
      icon: 'Info',
      content: {},
      is_active: true, 
      sort_order: 0 
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlock?.key || !editingBlock?.title) return;
    setSaving(true);
    try {
      if (editingBlock.id) {
        await updateInfoBlock(editingBlock.id, editingBlock);
      } else {
        await createInfoBlock(editingBlock);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this info block?')) return;
    try {
      await deleteInfoBlock(id);
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleActive = async (block: InfoBlock) => {
    try {
      await updateInfoBlock(block.id, { is_active: !block.is_active });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const saveSortOrder = async (id: string) => {
    try {
      await updateInfoBlock(id, { sort_order: sortOrders[id] });
      setBlocks(prev => prev.map(b => b.id === id ? { ...b, sort_order: sortOrders[id] } : b));
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Helper to render content preview based on block type
  const renderContentPreview = (block: InfoBlock) => {
    const c = block.content;
    if (block.key === 'operating_hours') {
      return `${c.days || ''} • ${c.hours || ''}`;
    } else if (block.key === 'contact') {
      return `${c.email || ''} • ${c.phone || ''}`;
    } else if (block.key === 'faq' && Array.isArray(c.items)) {
      return `${c.items.length} FAQ items`;
    }
    return JSON.stringify(c).substring(0, 50) + '...';
  };

  // Content editor based on block key
  const renderContentEditor = () => {
    if (!editingBlock) return null;
    const key = editingBlock.key;
    const content = editingBlock.content || {};

    if (key === 'operating_hours') {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Days (Mon-Thu)</label>
              <input 
                type="text"
                value={content.days || ''}
                onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, days: e.target.value } })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="e.g. Senin – Kamis"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Hours (Mon-Thu)</label>
              <input 
                type="text"
                value={content.hours || ''}
                onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, hours: e.target.value } })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="e.g. 08.00 – 15.30 WIB"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Friday Label</label>
              <input 
                type="text"
                value={content.friday || ''}
                onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, friday: e.target.value } })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="e.g. Jumat"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Hours (Friday)</label>
              <input 
                type="text"
                value={content.hour_friday || ''}
                onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, hour_friday: e.target.value } })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="e.g. 08.00 – 16.00 WIB"
              />
            </div>
          </div>
        </div>
      );
    } else if (key === 'contact') {
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
            <input 
              type="email"
              value={content.email || ''}
              onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, email: e.target.value } })}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Phone</label>
            <input 
              type="text"
              value={content.phone || ''}
              onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, phone: e.target.value } })}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Address</label>
            <input 
              type="text"
              value={content.address || ''}
              onChange={e => setEditingBlock({ ...editingBlock, content: { ...content, address: e.target.value } })}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      );
    } else if (key === 'faq') {
      const items: string[] = content.items || [];
      return (
        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-700 mb-1">FAQ Items (one per line)</label>
          <textarea 
            rows={6}
            value={items.join('\n')}
            onChange={e => setEditingBlock({ 
              ...editingBlock, 
              content: { ...content, items: e.target.value.split('\n').filter(s => s.trim()) } 
            })}
            className="w-full px-4 py-2 border border-slate-200 rounded-xl font-mono text-sm"
            placeholder="Enter each FAQ item on a new line..."
          />
        </div>
      );
    }

    // Default: Raw JSON editor for unknown types
    return (
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1">Content (JSON)</label>
        <textarea 
          rows={6}
          value={JSON.stringify(content, null, 2)}
          onChange={e => {
            try {
              setEditingBlock({ ...editingBlock, content: JSON.parse(e.target.value) });
            } catch {}
          }}
          className="w-full px-4 py-2 border border-slate-200 rounded-xl font-mono text-sm"
        />
      </div>
    );
  };

  return (
    <AdminShell 
      title="Info Page Content" 
      backTo="/admin/cms"
      actions={
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add Block</span>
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
              placeholder="Search blocks..."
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
                <th className="px-6 py-4 border-b border-slate-100">Block</th>
                <th className="px-6 py-4 border-b border-slate-100">Content Preview</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Order</th>
                <th className="px-6 py-4 border-b border-slate-100 w-24 text-center">Status</th>
                <th className="px-6 py-4 border-b border-slate-100 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No info blocks found.</td></tr>
              ) : (
                filtered.map((block) => (
                  <tr key={block.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Info className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{block.title}</h4>
                          <p className="text-xs text-slate-400 font-mono">{block.key}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-500 line-clamp-1">{renderContentPreview(block)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-center">
                        <input 
                          type="number"
                          value={sortOrders[block.id] ?? 0}
                          onChange={(e) => setSortOrders({ ...sortOrders, [block.id]: parseInt(e.target.value) || 0 })}
                          className="w-12 text-center border border-slate-200 rounded px-1 py-0.5 text-sm"
                        />
                        <button onClick={() => saveSortOrder(block.id)} className="p-1 text-blue-500 opacity-0 group-hover:opacity-100"><Save className="w-3 h-3" /></button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => toggleActive(block)} className={block.is_active ? 'text-green-500' : 'text-slate-300'}>
                        {block.is_active ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleOpenModal(block)} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(block.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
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
        title={editingBlock?.id ? 'Edit Info Block' : 'Create Info Block'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm whitespace-pre-wrap">
              <div className="flex items-center gap-2 font-bold mb-1"><Info className="w-4 h-4" /> Error</div>
              {errorMsg}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Key *</label>
              <input 
                required
                type="text"
                value={editingBlock?.key || ''}
                onChange={e => setEditingBlock({ ...editingBlock, key: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. operating_hours"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Title *</label>
              <input 
                required
                type="text"
                value={editingBlock?.title || ''}
                onChange={e => setEditingBlock({ ...editingBlock, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Jam Operasional"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Icon (Lucide name)</label>
              <input 
                type="text"
                value={editingBlock?.icon || ''}
                onChange={e => setEditingBlock({ ...editingBlock, icon: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
                placeholder="e.g. Clock, Phone, HelpCircle"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Sort Order</label>
              <input 
                type="number"
                value={editingBlock?.sort_order ?? 0}
                onChange={e => setEditingBlock({ ...editingBlock, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Dynamic content editor based on key */}
          <div className="pt-2">
            <div className="text-sm font-bold text-slate-700 mb-2">Content</div>
            {renderContentEditor()}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox"
              checked={editingBlock?.is_active ?? true}
              onChange={e => setEditingBlock({ ...editingBlock, is_active: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600"
            />
            <span className="text-sm font-bold text-slate-700">Display this block</span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium">Cancel</button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 disabled:opacity-50 font-medium">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Block
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
