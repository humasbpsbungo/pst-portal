import React, { useEffect, useState } from 'react';
import { 
  Search, Edit2, Trash2, Loader2, ToggleLeft, ToggleRight, 
  LockKeyhole, Unlock, Shield, UserCheck, UserX, Mail,
  Building, Clock, AlertTriangle, CheckCircle, XCircle, UserPlus
} from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import Modal from '../../components/admin/Modal';
import { listUsers, createUser, updateUser, deleteUser, toggleUserActive, unlockUser, isUserLocked } from '../../lib/users';
import type { User, UserRole } from '../../types';

// Format relative time
function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Format full datetime
function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function PetugasManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | UserRole>('all');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUserPassword, setNewUserPassword] = useState('');
  const [saving, setSaving] = useState(false);

  // Detail modal state
  const [detailUser, setDetailUser] = useState<User | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const data = await listUsers();
      
      if (data.length === 0) {
        console.warn('⚠️ No users found. Check RLS policies if this is unexpected.');
      }
      
      setUsers(data);
    } catch (err: any) {
      console.error('❌ Error loading users:', err);
      
      let errorMessage = 'Gagal memuat data petugas';
      if (err.message?.includes('permission') || err.code === 'PGRST301') {
        errorMessage += '\n\nKemungkinan masalah Row Level Security (RLS). Pastikan policy untuk tabel users sudah benar.';
      }
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  const filtered = users.filter(u => {
    const searchLower = search.toLowerCase();
    const matchesSearch = 
      (u.full_name || '').toLowerCase().includes(searchLower) ||
      (u.name || '').toLowerCase().includes(searchLower) ||
      u.email.toLowerCase().includes(searchLower) ||
      (u.department || '').toLowerCase().includes(searchLower);
    
    // More lenient role matching - handle null/undefined
    const matchesRole = filterRole === 'all' ? true : 
                        (u.role === filterRole || (!u.role && filterRole === 'petugas'));
    const matchesActive = filterActive === 'all' ? true :
                          filterActive === 'active' ? u.is_active : !u.is_active;
    
    return matchesSearch && matchesRole && matchesActive;
  });

  const handleOpenCreate = () => {
    setIsCreateMode(true);
    setEditingUser({
      id: '',
      email: '',
      full_name: '',
      name: '',
      role: 'petugas',
      department: '',
      is_active: true,
      two_factor_enabled: false,
      last_login: null,
      last_password_change: null,
      failed_login_attempts: null,
      locked_until: null,
      email_verified_at: null,
      created_at: '',
      updated_at: '',
    });
    setNewUserPassword('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setIsCreateMode(false);
    setEditingUser({ ...user });
    setNewUserPassword('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    // Validation
    if (!editingUser.email) {
      alert('Email wajib diisi');
      return;
    }
    
    if (isCreateMode && !newUserPassword) {
      alert('Password wajib diisi untuk user baru');
      return;
    }
    
    if (isCreateMode && newUserPassword.length < 6) {
      alert('Password minimal 6 karakter');
      return;
    }
    
    setSaving(true);
    try {
      if (isCreateMode) {
        // Create new user
        await createUser({
          email: editingUser.email,
          password: newUserPassword,
          full_name: editingUser.full_name || undefined,
          name: editingUser.name || undefined,
          role: editingUser.role || 'petugas',
          department: editingUser.department || undefined,
          is_active: editingUser.is_active,
        });
      } else {
        // Update existing user
        await updateUser(editingUser.id, {
          full_name: editingUser.full_name,
          name: editingUser.name,
          role: editingUser.role,
          department: editingUser.department,
          is_active: editingUser.is_active,
          two_factor_enabled: editingUser.two_factor_enabled,
        });
      }
      setIsModalOpen(false);
      setIsCreateMode(false);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Gagal menyimpan data petugas');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: User) => {
    if (!confirm(`Hapus petugas "${user.full_name || user.email}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await deleteUser(user.id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus petugas');
    }
  };

  const handleToggleActive = async (user: User) => {
    try {
      await toggleUserActive(user.id, user.is_active);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah status petugas');
    }
  };

  const handleUnlock = async (user: User) => {
    if (!confirm(`Buka kunci akun "${user.full_name || user.email}"?`)) return;
    try {
      await unlockUser(user.id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Gagal membuka kunci akun');
    }
  };

  const getRoleBadge = (role: string | null) => {
    switch (role) {
      case 'admin':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-violet-100 text-violet-700">
          <Shield className="w-3 h-3" /> Admin
        </span>;
      case 'petugas':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
          <UserCheck className="w-3 h-3" /> Petugas
        </span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-600">
          {role || 'Unknown'}
        </span>;
    }
  };

  const getStatusBadge = (user: User) => {
    const locked = isUserLocked(user);
    if (locked) {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-red-100 text-red-700">
        <LockKeyhole className="w-3 h-3" /> Terkunci
      </span>;
    }
    if (!user.is_active) {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-700">
        <UserX className="w-3 h-3" /> Nonaktif
      </span>;
    }
    return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-700">
      <CheckCircle className="w-3 h-3" /> Aktif
    </span>;
  };

  // Stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.is_active).length;
  const lockedUsers = users.filter(u => isUserLocked(u)).length;
  const adminCount = users.filter(u => u.role === 'admin').length;

  return (
    <AdminShell 
      title="Kelola Petugas" 
      backTo="/admin/dashboard"
      actions={
        <button 
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah User</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="text-2xl font-black text-slate-800">{totalUsers}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Petugas</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="text-2xl font-black text-emerald-600">{activeUsers}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aktif</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="text-2xl font-black text-violet-600">{adminCount}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Admin</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="text-2xl font-black text-red-600">{lockedUsers}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Terkunci</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 bg-white flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Cari nama, email, atau departemen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-500 hidden md:inline">Role:</span>
              <select 
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="all">Semua Role</option>
                <option value="admin">Admin</option>
                <option value="petugas">Petugas</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-500 hidden md:inline">Status:</span>
              <select 
                value={filterActive}
                onChange={(e) => setFilterActive(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/80 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 border-b border-slate-100">Petugas</th>
                <th className="px-6 py-4 border-b border-slate-100">Departemen</th>
                <th className="px-6 py-4 border-b border-slate-100 text-center">Role</th>
                <th className="px-6 py-4 border-b border-slate-100 text-center">Status</th>
                <th className="px-6 py-4 border-b border-slate-100">Last Login</th>
                <th className="px-6 py-4 border-b border-slate-100 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    Memuat data petugas...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-slate-400">
                    <UserX className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <div className="font-bold">Tidak ada petugas ditemukan</div>
                    <div className="text-sm mt-1">Coba ubah filter pencarian Anda</div>
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr 
                    key={user.id} 
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => setDetailUser(user)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-100">
                          {(user.full_name || user.email)[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{user.full_name || user.name || '-'}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Building className="w-4 h-4 text-slate-400" />
                        {user.department || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {getStatusBadge(user)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {formatRelativeTime(user.last_login)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        {isUserLocked(user) && (
                          <button 
                            onClick={() => handleUnlock(user)}
                            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                            title="Buka Kunci"
                          >
                            <Unlock className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleToggleActive(user)}
                          className={`p-2 transition-all rounded-lg ${
                            user.is_active 
                              ? 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50' 
                              : 'text-slate-300 hover:text-slate-500 hover:bg-slate-50'
                          }`}
                          title={user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        >
                          {user.is_active ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                        </button>
                        <button 
                          onClick={() => handleOpenEdit(user)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(user)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Hapus"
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
        onClose={() => { setIsModalOpen(false); setIsCreateMode(false); }}
        title={isCreateMode ? 'Tambah User Baru' : 'Edit Petugas'}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Nama Lengkap</label>
              <input 
                type="text"
                value={editingUser?.full_name || ''}
                onChange={e => setEditingUser(prev => prev ? { ...prev, full_name: e.target.value } : null)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="Nama lengkap petugas"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Username</label>
              <input 
                type="text"
                value={editingUser?.name || ''}
                onChange={e => setEditingUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="Username"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                Email {isCreateMode && <span className="text-red-500">*</span>}
              </label>
              <input 
                type="email"
                required={isCreateMode}
                value={editingUser?.email || ''}
                onChange={e => setEditingUser(prev => prev ? { ...prev, email: e.target.value } : null)}
                disabled={!isCreateMode}
                className={`w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 ${
                  !isCreateMode ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''
                }`}
                placeholder="user@example.com"
              />
              {!isCreateMode && <p className="text-xs text-slate-500 mt-1">Email tidak dapat diubah</p>}
            </div>
            
            {isCreateMode && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Password <span className="text-red-500">*</span>
                </label>
                <input 
                  type="password"
                  required
                  value={newUserPassword}
                  onChange={e => setNewUserPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                  placeholder="Minimal 6 karakter"
                  minLength={6}
                />
                <p className="text-xs text-slate-500 mt-1">Password minimal 6 karakter</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Role</label>
              <select 
                value={editingUser?.role || ''}
                onChange={e => setEditingUser(prev => prev ? { ...prev, role: (e.target.value || null) as UserRole | null } : null)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Pilih Role</option>
                <option value="admin">Admin</option>
                <option value="petugas">Petugas</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Departemen</label>
              <input 
                type="text"
                value={editingUser?.department || ''}
                onChange={e => setEditingUser(prev => prev ? { ...prev, department: e.target.value } : null)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="Nama departemen"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 p-4 bg-slate-50 rounded-xl">
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox"
                checked={editingUser?.is_active ?? true}
                onChange={e => setEditingUser(prev => prev ? { ...prev, is_active: e.target.checked } : null)}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-sm font-bold text-slate-700">Akun Aktif</span>
                <p className="text-xs text-slate-500">Petugas yang tidak aktif tidak dapat login</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox"
                checked={editingUser?.two_factor_enabled ?? false}
                onChange={e => setEditingUser(prev => prev ? { ...prev, two_factor_enabled: e.target.checked } : null)}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-sm font-bold text-slate-700">Two-Factor Authentication</span>
                <p className="text-xs text-slate-500">Aktifkan verifikasi dua langkah</p>
              </div>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-bold"
            >
              Batal
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 font-bold"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isCreateMode ? 'Tambah User' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal 
        isOpen={!!detailUser} 
        onClose={() => setDetailUser(null)}
        title="Detail Petugas"
        size="lg"
      >
        {detailUser && (
          <div className="space-y-6">
            {/* Header with Avatar */}
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-violet-50 rounded-xl">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {(detailUser.full_name || detailUser.email)[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800">{detailUser.full_name || detailUser.name || 'Unnamed'}</h3>
                <p className="text-slate-500">{detailUser.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  {getRoleBadge(detailUser.role)}
                  {getStatusBadge(detailUser)}
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Departemen</div>
                <div className="font-bold text-slate-800">{detailUser.department || '-'}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Username</div>
                <div className="font-bold text-slate-800">{detailUser.name || '-'}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Last Login</div>
                <div className="font-bold text-slate-800">{formatDateTime(detailUser.last_login)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Password Terakhir Diubah</div>
                <div className="font-bold text-slate-800">{formatDateTime(detailUser.last_password_change)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email Terverifikasi</div>
                <div className="flex items-center gap-2">
                  {detailUser.email_verified_at ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      <span className="font-bold text-emerald-600">Terverifikasi</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-amber-500" />
                      <span className="font-bold text-amber-600">Belum Terverifikasi</span>
                    </>
                  )}
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Two-Factor Auth</div>
                <div className="flex items-center gap-2">
                  {detailUser.two_factor_enabled ? (
                    <>
                      <Shield className="w-4 h-4 text-emerald-500" />
                      <span className="font-bold text-emerald-600">Aktif</span>
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 text-slate-400" />
                      <span className="font-bold text-slate-500">Tidak Aktif</span>
                    </>
                  )}
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Akun Dibuat</div>
                <div className="font-bold text-slate-800">{formatDateTime(detailUser.created_at)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Terakhir Diperbarui</div>
                <div className="font-bold text-slate-800">{formatDateTime(detailUser.updated_at)}</div>
              </div>
            </div>

            {/* Security Info */}
            {(detailUser.failed_login_attempts && detailUser.failed_login_attempts > 0) || detailUser.locked_until ? (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                <div className="flex items-center gap-2 text-red-700 font-bold mb-2">
                  <AlertTriangle className="w-5 h-5" />
                  Informasi Keamanan
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-600">Percobaan Login Gagal:</span>
                    <span className="ml-2 font-bold text-red-600">{detailUser.failed_login_attempts || 0}</span>
                  </div>
                  {detailUser.locked_until && (
                    <div>
                      <span className="text-slate-600">Terkunci Sampai:</span>
                      <span className="ml-2 font-bold text-red-600">{formatDateTime(detailUser.locked_until)}</span>
                    </div>
                  )}
                </div>
                {isUserLocked(detailUser) && (
                  <button
                    onClick={() => { handleUnlock(detailUser); setDetailUser(null); }}
                    className="mt-3 flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all font-bold text-sm"
                  >
                    <Unlock className="w-4 h-4" />
                    Buka Kunci Akun
                  </button>
                )}
              </div>
            ) : null}

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button 
                onClick={() => setDetailUser(null)}
                className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-bold"
              >
                Tutup
              </button>
              <button 
                onClick={() => { setDetailUser(null); handleOpenEdit(detailUser); }}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-all font-bold"
              >
                <Edit2 className="w-4 h-4" />
                Edit Petugas
              </button>
            </div>
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}
