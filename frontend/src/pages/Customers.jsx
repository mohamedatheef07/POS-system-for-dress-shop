import React, { useState, useEffect } from 'react';
import { Users, Search, Plus, Edit, Phone, Mail, Award, Calendar, Receipt, Trash2 } from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';
import { useSettings } from '../context/SettingsContext';

const Customers = () => {
  const { settings } = useSettings();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    loyalty_points: '0'
  });
  const [formLoading, setFormLoading] = useState(false);

  // History state
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [salesHistory, setSalesHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers');
      if (res.data.success) {
        setCustomers(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load customers registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const currency = settings.currency || 'Rs.';

  const handleOpenForm = (cust = null) => {
    if (cust) {
      setEditingCustomer(cust);
      setFormData({
        name: cust.name,
        phone: cust.phone,
        email: cust.email || '',
        loyalty_points: cust.loyalty_points.toString()
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        loyalty_points: '0'
      });
    }
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error('Name and Phone number are mandatory.');
      return;
    }

    setFormLoading(true);
    try {
      let res;
      if (editingCustomer) {
        res = await api.put(`/customers/${editingCustomer.id}`, formData);
      } else {
        res = await api.post('/customers', formData);
      }

      if (res.data.success) {
        toast.success(res.data.message);
        setShowModal(false);
        fetchCustomers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to persist customer.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteCustomer = async (cust) => {
    const confirmDelete = window.confirm(`Are you absolutely sure you want to delete the shopper profile for "${cust.name}"? This cannot be undone.`);
    if (!confirmDelete) return;

    try {
      const res = await api.delete(`/customers/${cust.id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchCustomers();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete customer profile.');
    }
  };

  // Fetch purchase history for a customer
  const handleOpenHistory = async (cust) => {
    setSelectedHistory(cust);
    setShowHistoryModal(true);
    setHistoryLoading(true);
    setSalesHistory([]);

    try {
      const res = await api.get('/sales'); // fetch all sales
      if (res.data.success) {
        // filter sales that belong to this customer
        const custSales = res.data.data.filter(s => s.customer_id === cust.id);
        setSalesHistory(custSales);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to query customer invoice records.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => {
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.phone.includes(q) || (c.email && c.email.toLowerCase().includes(q));
  });

  return (
    <div class="space-y-6">
      {/* Title Header with Action Buttons */}
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Customer Registry
          </h2>
          <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
            Manage your loyal shopper directory, award loyalty points and audit historical sales checkouts.
          </p>
        </div>

        <button
          onClick={() => handleOpenForm()}
          class="flex items-center space-x-2 px-4 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-500/10 font-bold text-xs transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Customer</span>
        </button>
      </div>

      {/* FILTER PANEL */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
        <div class="relative">
          <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customers by name, registered phone number or email address..."
            class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-medium"
          />
        </div>
      </div>

      {/* CUSTOMERS DATA TABLE */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-premium overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <th class="py-4 pl-6">Customer Shopper</th>
                <th class="py-4">Phone Number</th>
                <th class="py-4">Email Address</th>
                <th class="py-4 text-center">Loyalty Balance</th>
                <th class="py-4">Member Since</th>
                <th class="py-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="6" class="py-12 text-center text-slate-400">
                    <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <span>Loading customers...</span>
                  </td>
                </tr>
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map((c) => (
                  <tr key={c.id} class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    {/* Name */}
                    <td class="py-4 pl-6">
                      <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 font-bold overflow-hidden">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <h4 class="font-extrabold text-slate-800 dark:text-slate-200 leading-snug">{c.name}</h4>
                      </div>
                    </td>

                    {/* Phone */}
                    <td class="py-4 font-mono font-bold text-slate-600 dark:text-slate-400 flex items-center space-x-2 mt-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.phone}</span>
                    </td>

                    {/* Email */}
                    <td class="py-4 text-slate-500">
                      {c.email ? (
                        <div class="flex items-center space-x-2">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{c.email}</span>
                        </div>
                      ) : (
                        <span class="text-slate-300 italic">No email address</span>
                      )}
                    </td>

                    {/* Loyalty Points */}
                    <td class="py-4 text-center">
                      <span class="inline-flex items-center space-x-1.5 font-black px-2.5 py-1 rounded-xl text-[10px] bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400">
                        <Award className="w-3.5 h-3.5" />
                        <span>{c.loyalty_points} pts</span>
                      </span>
                    </td>

                    {/* Registration Date */}
                    <td class="py-4 text-slate-500 flex items-center space-x-2 mt-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(c.created_at).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'})}</span>
                    </td>

                    {/* Actions */}
                    <td class="py-4 pr-6 text-right">
                      <div class="flex items-center justify-end space-x-2">
                        {/* History */}
                        <button
                          onClick={() => handleOpenHistory(c)}
                          class="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                          title="Purchase History"
                        >
                          <Receipt className="w-4 h-4 text-slate-500" />
                        </button>
                        {/* Edit */}
                        <button
                          onClick={() => handleOpenForm(c)}
                          class="p-2 border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:text-blue-600 rounded-xl transition-all"
                          title="Edit Profile"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {/* Delete */}
                        <button
                          onClick={() => handleDeleteCustomer(c)}
                          class="p-2 border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 rounded-xl transition-all"
                          title="Delete Profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" class="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No matching customers registered in shopper registry.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: ADD / EDIT CUSTOMER FORM */}
      {showModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-sm w-full shadow-2xl relative animate-scale-up">
            <h3 class="text-base font-black text-slate-800 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <Users className="w-5 h-5 text-brand-500" />
              <span>{editingCustomer ? 'Modify Customer Profile' : 'Register Customer'}</span>
            </h3>

            <form onSubmit={handleFormSubmit} class="space-y-4 mt-6 text-xs font-semibold text-slate-500">
              <div>
                <label class="block mb-1.5">Customer Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Kamal Silva"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required
                />
              </div>

              <div>
                <label class="block mb-1.5">Phone Number *</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="07XXXXXXXX"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono"
                  required
                />
              </div>

              <div>
                <label class="block mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="kamal@gmail.com"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              {editingCustomer && (
                <div>
                  <label class="block mb-1.5">Loyalty Points Balance</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.loyalty_points}
                    onChange={(e) => setFormData({ ...formData, loyalty_points: e.target.value })}
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-bold"
                  />
                </div>
              )}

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
                    <span>{editingCustomer ? 'Save Profile' : 'Register Customer'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CUSTOMER PURCHASE INVOICE RECORDS HISTORY */}
      {showHistoryModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-2xl w-full shadow-2xl relative max-h-[80vh] overflow-y-auto animate-scale-up">
            <h3 class="text-base font-black text-slate-800 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <Receipt className="w-5 h-5 text-brand-500" />
              <span>Purchase Invoice Logs</span>
            </h3>

            {selectedHistory && (
              <div class="my-4 text-xs font-semibold text-slate-500">
                Purchase audit trail for: <span class="text-slate-800 dark:text-white font-extrabold ml-1">{selectedHistory.name}</span>
              </div>
            )}

            <div class="my-4 overflow-x-auto min-h-[200px]">
              {historyLoading ? (
                <div class="flex flex-col items-center justify-center py-12">
                  <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                  <span class="text-xs font-semibold text-slate-400 mt-3">Fetching shoppers historical billing...</span>
                </div>
              ) : salesHistory.length > 0 ? (
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 pb-2">
                      <th>Invoice No</th>
                      <th>Date</th>
                      <th>Payment</th>
                      <th class="text-right">Net Amount</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-50 dark:divide-slate-900 text-xs font-medium">
                    {salesHistory.map((s) => (
                      <tr key={s.id} class="hover:bg-slate-50/50">
                        <td class="py-3 font-mono font-bold text-brand-600 dark:text-brand-500">{s.invoice_no}</td>
                        <td class="py-3 text-slate-500">
                          {new Date(s.created_at).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'})}
                        </td>
                        <td class="py-3 text-slate-600 uppercase text-[10px] font-bold">{s.payment_method}</td>
                        <td class="py-3 text-right font-black text-slate-800 dark:text-white">
                          {currency} {parseFloat(s.net_amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p class="text-center text-slate-400 text-xs py-12 font-medium">
                  No invoice checkouts registered for this customer member profile.
                </p>
              )}
            </div>

            <button
              onClick={() => setShowHistoryModal(false)}
              class="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-colors"
            >
              Close Ledger
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
