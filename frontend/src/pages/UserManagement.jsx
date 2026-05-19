import React, { useState, useEffect } from 'react';
import { UserCog, Plus, Search, User, Edit, ShieldCheck, Mail, Phone, Lock, Calendar } from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    role: 'cashier',
    status: 'active'
  });
  const [formLoading, setFormLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load employee staff registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenForm = (usr = null) => {
    if (usr) {
      setEditingUser(usr);
      setFormData({
        username: usr.username,
        password: '', // blank on edit, only updates if filled
        name: usr.name,
        email: usr.email || '',
        phone: usr.phone || '',
        role: usr.role,
        status: usr.status
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        password: '',
        name: '',
        email: '',
        phone: '',
        role: 'cashier',
        status: 'active'
      });
    }
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.name) {
      toast.error('Username and Name are required.');
      return;
    }

    if (!editingUser && !formData.password) {
      toast.error('Password is required for registration.');
      return;
    }

    setFormLoading(true);
    try {
      let res;
      if (editingUser) {
        res = await api.put(`/users/${editingUser.id}`, formData);
      } else {
        res = await api.post('/users', formData);
      }

      if (res.data.success) {
        toast.success(res.data.message);
        setShowModal(false);
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save staff record.');
    } finally {
      setFormLoading(false);
    }
  };

  const filteredUsers = users.filter(u => {
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
  });

  return (
    <div class="space-y-6">
      {/* Title */}
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Employee Staff Registry
          </h2>
          <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
            Manage cashier terminals, administrator roles, access controls and activation states.
          </p>
        </div>

        <button
          onClick={() => handleOpenForm()}
          class="flex items-center space-x-2 px-4 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-500/10 font-bold text-xs transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Register Employee Staff</span>
        </button>
      </div>

      {/* FILTER */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
        <div class="relative">
          <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff by full name or terminal login username..."
            class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-medium"
          />
        </div>
      </div>

      {/* DATA TABLE */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-premium overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <th class="py-4 pl-6">Staff Member</th>
                <th class="py-4">Terminal Username</th>
                <th class="py-4">Access Role</th>
                <th class="py-4">Contact Info</th>
                <th class="py-4 text-center">Status</th>
                <th class="py-4">Registered Date</th>
                <th class="py-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" class="py-12 text-center text-slate-400">
                    <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <span>Loading staff directory...</span>
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id} class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    {/* Identity */}
                    <td class="py-4 pl-6">
                      <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 font-bold overflow-hidden">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <h4 class="font-extrabold text-slate-800 dark:text-slate-200 leading-snug">{u.name}</h4>
                      </div>
                    </td>

                    {/* Username */}
                    <td class="py-4 font-mono font-bold text-slate-500 dark:text-slate-400">
                      {u.username}
                    </td>

                    {/* Role badge */}
                    <td class="py-4">
                      <span class={`
                        inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider
                        ${u.role === 'admin'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' 
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        }
                      `}>
                        {u.role}
                      </span>
                    </td>

                    {/* Contact */}
                    <td class="py-4 text-slate-500 leading-normal space-y-0.5 font-medium">
                      {u.phone && <div class="flex items-center space-x-1.5"><Phone className="w-3 h-3 text-slate-400" /> <span>{u.phone}</span></div>}
                      {u.email && <div class="flex items-center space-x-1.5"><Mail className="w-3 h-3 text-slate-400" /> <span>{u.email}</span></div>}
                    </td>

                    {/* Status */}
                    <td class="py-4 text-center">
                      <span class={`inline-block text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider
                        ${u.status === 'active' 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                        }
                      `}>
                        {u.status}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td class="py-4 text-slate-500 flex items-center space-x-2 mt-2 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(u.created_at).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'})}</span>
                    </td>

                    {/* Actions */}
                    <td class="py-4 pr-6 text-right">
                      <button
                        onClick={() => handleOpenForm(u)}
                        class="p-2 border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:text-blue-600 rounded-xl transition-all"
                        title="Edit Role & status"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" class="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No matching staff members registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORM MODAL */}
      {showModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-sm w-full shadow-2xl relative animate-scale-up">
            <h3 class="text-base font-black text-slate-800 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <UserCog className="w-5 h-5 text-brand-500" />
              <span>{editingUser ? 'Modify Staff Profile' : 'Register Staff Profile'}</span>
            </h3>

            <form onSubmit={handleFormSubmit} class="space-y-4 mt-6 text-xs font-semibold text-slate-500">
              {/* Name */}
              <div>
                <label class="block mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nimal Perera"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required
                />
              </div>

              {/* Username */}
              <div>
                <label class="block mb-1.5">Terminal Login Username *</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="cashier_nimal"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono"
                  disabled={!!editingUser}
                  required
                />
              </div>

              {/* Password */}
              <div>
                <div class="flex justify-between items-center mb-1.5">
                  <label>Terminal Password *</label>
                  {editingUser && <span class="text-[9px] text-slate-400 font-bold uppercase">Leave blank to keep unchanged</span>}
                </div>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={editingUser ? '••••••••' : 'Enter secure password'}
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required={!editingUser}
                />
              </div>

              {/* Contact numbers */}
              <div>
                <label class="block mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+947XXXXXXXX"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono"
                />
              </div>

              {/* Email */}
              <div>
                <label class="block mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nimal@newmallikas.com"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              {/* Grid: Role & Status */}
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block mb-1.5">System Access Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  >
                    <option value="cashier">Cashier</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label class="block mb-1.5">Activation State</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div class="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  class="flex-1 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white rounded-xl font-bold shadow-lg shadow-brand-500/10 transition-all flex items-center justify-center space-x-2"
                >
                  {formLoading ? (
                    <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>{editingUser ? 'Save Member' : 'Register Staff'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
